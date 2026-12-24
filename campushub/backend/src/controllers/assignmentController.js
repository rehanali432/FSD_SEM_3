import Assignment from "../models/Assignment.js";
import Course from "../models/Course.js";
import Submission from "../models/Submission.js";
import { AppError } from "../middleware/errorHandler.js";
import {
  buildPaginationMeta,
  buildSortOption,
  escapeRegex,
  parsePagination,
} from "../utils/queryHelpers.js";

export function computeAssignmentStatus(assignment, submission, now = new Date()) {
  if (submission) {
    return submission.status === "graded" ? "graded" : "submitted";
  }

  const due = new Date(assignment.dueDate);
  if (due < now) {
    return "overdue";
  }

  const hoursRemaining = (due.getTime() - now.getTime()) / (1000 * 60 * 60);
  if (hoursRemaining <= 48) {
    return "due_soon";
  }

  return "pending";
}

async function getAccessibleCourseIds(user) {
  if (user.role === "admin") {
    const allCourses = await Course.find().select("_id");
    return allCourses.map((c) => c._id);
  }
  const courses = await Course.find({
    $or: [{ createdBy: user._id }, { isSharedCatalog: true }],
  }).select("_id");
  return courses.map((c) => c._id);
}

function canManageAssignment(assignment, user) {
  return assignment.createdBy.equals(user._id) || user.role === "admin";
}

export async function listAssignments(req, res) {
  const { search, course, priority, status, sort } = req.query;
  const { page, limit, skip } = parsePagination(req.query, 12);

  const accessibleCourseIds = await getAccessibleCourseIds(req.user);
  const filter = {
    course: { $in: accessibleCourseIds },
  };

  if (req.user.role !== "admin") {
    filter.isPublished = true;
  }

  if (course) {
    const requestedVisible = accessibleCourseIds.some(
      (id) => id.toString() === String(course)
    );
    if (!requestedVisible) {
      return res.json({
        success: true,
        data: {
          assignments: [],
          pagination: buildPaginationMeta(0, page, limit),
        },
      });
    }
    filter.course = course;
  }

  if (priority && ["low", "medium", "high"].includes(priority)) {
    filter.priority = priority;
  }

  if (search && search.trim()) {
    const regex = new RegExp(escapeRegex(search.trim()), "i");
    filter.$or = [{ title: regex }, { description: regex }];
  }

  const userSubmissions = await Submission.find({ student: req.user._id }).select(
    "assignment status"
  );
  const allSubmittedIds = userSubmissions.map((s) => s.assignment);
  const gradedIds = userSubmissions
    .filter((s) => s.status === "graded")
    .map((s) => s.assignment);
  const ungradedSubmittedIds = userSubmissions
    .filter((s) => s.status !== "graded")
    .map((s) => s.assignment);

  const now = new Date();
  const in48Hours = new Date(now.getTime() + 48 * 60 * 60 * 1000);

  if (status === "graded") {
    filter._id = { $in: gradedIds };
  } else if (status === "submitted") {
    filter._id = { $in: ungradedSubmittedIds };
  } else if (status === "pending") {
    filter._id = { $nin: allSubmittedIds };
  } else if (status === "overdue") {
    filter._id = { $nin: allSubmittedIds };
    filter.dueDate = { $lt: now };
  } else if (status === "due_soon") {
    filter._id = { $nin: allSubmittedIds };
    filter.dueDate = { $gte: now, $lte: in48Hours };
  }

  const sortOption = buildSortOption(
    sort,
    ["dueDate", "priority", "maxMarks", "title", "createdAt"],
    { dueDate: 1 }
  );

  const [total, assignments] = await Promise.all([
    Assignment.countDocuments(filter),
    Assignment.find(filter)
      .sort(sortOption)
      .skip(skip)
      .limit(limit)
      .populate("course", "code title colorTag semester")
      .populate("createdBy", "name role"),
  ]);

  const assignmentIds = assignments.map((item) => item._id);
  const matchingSubmissions =
    assignmentIds.length > 0
      ? await Submission.find({
          assignment: { $in: assignmentIds },
          student: req.user._id,
        })
      : [];

  const submissionMap = new Map(
    matchingSubmissions.map((sub) => [sub.assignment.toString(), sub])
  );

  const enriched = assignments.map((item) => {
    const mySubmission = submissionMap.get(item._id.toString()) || null;
    return {
      ...item.toObject(),
      mySubmission,
      computedStatus: computeAssignmentStatus(item, mySubmission, now),
    };
  });

  res.json({
    success: true,
    data: {
      assignments: enriched,
      pagination: buildPaginationMeta(total, page, limit),
    },
  });
}

export async function getAssignmentById(req, res) {
  const assignment = await Assignment.findById(req.params.id)
    .populate("course", "code title instructor colorTag semester isSharedCatalog createdBy")
    .populate("createdBy", "name role");

  if (!assignment) {
    throw new AppError("Assignment not found", 404);
  }

  const courseDoc = assignment.course;
  const canViewCourse =
    courseDoc &&
    (courseDoc.isSharedCatalog ||
      courseDoc.createdBy.equals(req.user._id) ||
      req.user.role === "admin");

  if (!canViewCourse || (!assignment.isPublished && !canManageAssignment(assignment, req.user))) {
    throw new AppError("Assignment not found", 404);
  }

  const mySubmission = await Submission.findOne({
    assignment: assignment._id,
    student: req.user._id,
  });

  let submissionCount = undefined;
  if (req.user.role === "admin") {
    submissionCount = await Submission.countDocuments({ assignment: assignment._id });
  }

  res.json({
    success: true,
    data: {
      assignment: {
        ...assignment.toObject(),
        mySubmission,
        computedStatus: computeAssignmentStatus(assignment, mySubmission),
        ...(submissionCount !== undefined ? { submissionCount } : {}),
      },
    },
  });
}

export async function createAssignment(req, res) {
  const { title, description, course: courseId, dueDate, maxMarks, priority, resourceUrl } =
    req.body;

  const courseDoc = await Course.findById(courseId);
  if (!courseDoc) {
    throw new AppError("Selected course was not found", 404);
  }

  const canAddToCourse =
    courseDoc.createdBy.equals(req.user._id) ||
    courseDoc.isSharedCatalog ||
    req.user.role === "admin";

  if (!canAddToCourse) {
    throw new AppError("You do not have permission to add assignments to this course", 403);
  }

  const assignment = await Assignment.create({
    title,
    description,
    course: courseDoc._id,
    createdBy: req.user._id,
    dueDate,
    maxMarks: maxMarks || 100,
    priority: priority || "medium",
    resourceUrl: resourceUrl || "",
  });

  const populated = await Assignment.findById(assignment._id)
    .populate("course", "code title colorTag semester")
    .populate("createdBy", "name role");

  res.status(201).json({
    success: true,
    message: "Assignment created successfully",
    data: {
      assignment: {
        ...populated.toObject(),
        mySubmission: null,
        computedStatus: computeAssignmentStatus(populated, null),
      },
    },
  });
}

export async function updateAssignment(req, res) {
  const assignment = await Assignment.findById(req.params.id);
  if (!assignment) {
    throw new AppError("Assignment not found", 404);
  }

  if (!canManageAssignment(assignment, req.user)) {
    throw new AppError("You do not have permission to edit this assignment", 403);
  }

  if (req.body.course) {
    const targetCourse = await Course.findById(req.body.course);
    if (!targetCourse) {
      throw new AppError("Selected course was not found", 404);
    }
    assignment.course = targetCourse._id;
  }

  const updatableFields = [
    "title",
    "description",
    "dueDate",
    "maxMarks",
    "priority",
    "resourceUrl",
  ];

  for (const field of updatableFields) {
    if (req.body[field] !== undefined) {
      assignment[field] = req.body[field];
    }
  }

  await assignment.save();

  const populated = await Assignment.findById(assignment._id)
    .populate("course", "code title colorTag semester")
    .populate("createdBy", "name role");

  res.json({
    success: true,
    message: "Assignment updated successfully",
    data: { assignment: populated },
  });
}

export async function deleteAssignment(req, res) {
  const assignment = await Assignment.findById(req.params.id);
  if (!assignment) {
    throw new AppError("Assignment not found", 404);
  }

  if (!canManageAssignment(assignment, req.user)) {
    throw new AppError("You do not have permission to delete this assignment", 403);
  }

  await Promise.all([
    Submission.deleteMany({ assignment: assignment._id }),
    assignment.deleteOne(),
  ]);

  res.json({
    success: true,
    message: "Assignment deleted successfully",
  });
}
