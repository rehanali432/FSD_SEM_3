import Course from "../models/Course.js";
import Assignment from "../models/Assignment.js";
import Submission from "../models/Submission.js";
import Task from "../models/Task.js";
import StudyResource from "../models/StudyResource.js";
import { AppError } from "../middleware/errorHandler.js";
import {
  buildPaginationMeta,
  buildSortOption,
  escapeRegex,
  parsePagination,
} from "../utils/queryHelpers.js";

function canViewCourse(course, user) {
  return (
    course.isSharedCatalog ||
    course.createdBy.equals(user._id) ||
    user.role === "admin"
  );
}

function canManageCourse(course, user) {
  return course.createdBy.equals(user._id) || user.role === "admin";
}

export async function listCourses(req, res) {
  const { search, semester, scope = "all", sort } = req.query;
  const { page, limit, skip } = parsePagination(req.query, 12);

  const filter = {};

  if (scope === "mine") {
    filter.createdBy = req.user._id;
  } else if (scope === "catalog") {
    filter.isSharedCatalog = true;
  } else if (req.user.role !== "admin") {
    filter.$or = [{ createdBy: req.user._id }, { isSharedCatalog: true }];
  }

  if (semester) {
    const parsedSemester = Number.parseInt(semester, 10);
    if (!Number.isNaN(parsedSemester)) {
      filter.semester = parsedSemester;
    }
  }

  if (search && search.trim()) {
    const regex = new RegExp(escapeRegex(search.trim()), "i");
    filter.$and = [
      ...(filter.$and || []),
      { $or: [{ code: regex }, { title: regex }, { instructor: regex }] },
    ];
  }

  const sortOption = buildSortOption(
    sort,
    ["code", "title", "credits", "semester", "createdAt"],
    { semester: 1, code: 1 }
  );

  const [total, courses] = await Promise.all([
    Course.countDocuments(filter),
    Course.find(filter)
      .sort(sortOption)
      .skip(skip)
      .limit(limit)
      .populate("createdBy", "name role"),
  ]);

  const courseIds = courses.map((course) => course._id);
  const assignmentCounts =
    courseIds.length > 0
      ? await Assignment.aggregate([
          { $match: { course: { $in: courseIds }, isPublished: true } },
          { $group: { _id: "$course", count: { $sum: 1 } } },
        ])
      : [];

  const countMap = new Map(
    assignmentCounts.map((item) => [item._id.toString(), item.count])
  );

  const enrichedCourses = courses.map((course) => ({
    ...course.toObject(),
    assignmentCount: countMap.get(course._id.toString()) || 0,
  }));

  res.json({
    success: true,
    data: {
      courses: enrichedCourses,
      pagination: buildPaginationMeta(total, page, limit),
    },
  });
}

export async function getCourseById(req, res) {
  const course = await Course.findById(req.params.id).populate("createdBy", "name role");

  if (!course || !canViewCourse(course, req.user)) {
    throw new AppError("Course not found", 404);
  }

  const [assignments, tasks, resources] = await Promise.all([
    Assignment.find({ course: course._id, isPublished: true }).sort({ dueDate: 1 }),
    Task.find({ user: req.user._id, course: course._id }).sort({ completed: 1, dueDate: 1 }),
    StudyResource.find({ user: req.user._id, course: course._id }).sort({
      isPinned: -1,
      updatedAt: -1,
    }),
  ]);

  const assignmentIds = assignments.map((item) => item._id);
  const submissions =
    assignmentIds.length > 0
      ? await Submission.find({
          assignment: { $in: assignmentIds },
          student: req.user._id,
        })
      : [];

  const submissionMap = new Map(
    submissions.map((sub) => [sub.assignment.toString(), sub])
  );

  const assignmentsWithSubmission = assignments.map((item) => ({
    ...item.toObject(),
    mySubmission: submissionMap.get(item._id.toString()) || null,
  }));

  res.json({
    success: true,
    data: {
      course,
      assignments: assignmentsWithSubmission,
      tasks,
      resources,
    },
  });
}

export async function createCourse(req, res) {
  const { code, title, instructor, credits, semester, colorTag, syllabusSummary, isSharedCatalog } =
    req.body;

  // Only admins can publish courses to the shared campus catalog
  const sharedFlag = req.user.role === "admin" ? Boolean(isSharedCatalog) : false;

  const course = await Course.create({
    code,
    title,
    instructor,
    credits: credits || 4,
    semester: semester || req.user.semester || 3,
    colorTag: colorTag || "#14534D",
    syllabusSummary: syllabusSummary || "",
    isSharedCatalog: sharedFlag,
    createdBy: req.user._id,
  });

  res.status(201).json({
    success: true,
    message: "Course created successfully",
    data: { course },
  });
}

export async function updateCourse(req, res) {
  const course = await Course.findById(req.params.id);
  if (!course) {
    throw new AppError("Course not found", 404);
  }

  if (!canManageCourse(course, req.user)) {
    throw new AppError("You do not have permission to edit this course", 403);
  }

  const updatableFields = [
    "code",
    "title",
    "instructor",
    "credits",
    "semester",
    "colorTag",
    "syllabusSummary",
  ];

  for (const field of updatableFields) {
    if (req.body[field] !== undefined) {
      course[field] = req.body[field];
    }
  }

  if (req.user.role === "admin" && req.body.isSharedCatalog !== undefined) {
    course.isSharedCatalog = Boolean(req.body.isSharedCatalog);
  }

  await course.save();

  res.json({
    success: true,
    message: "Course updated successfully",
    data: { course },
  });
}

export async function deleteCourse(req, res) {
  const course = await Course.findById(req.params.id);
  if (!course) {
    throw new AppError("Course not found", 404);
  }

  if (!canManageCourse(course, req.user)) {
    throw new AppError("You do not have permission to delete this course", 403);
  }

  const courseAssignments = await Assignment.find({ course: course._id }).select("_id");
  const assignmentIds = courseAssignments.map((item) => item._id);

  await Promise.all([
    Submission.deleteMany({ assignment: { $in: assignmentIds } }),
    Assignment.deleteMany({ course: course._id }),
    Task.updateMany({ course: course._id }, { $set: { course: null } }),
    StudyResource.updateMany({ course: course._id }, { $set: { course: null } }),
    course.deleteOne(),
  ]);

  res.json({
    success: true,
    message: "Course and linked assignments deleted successfully",
  });
}
