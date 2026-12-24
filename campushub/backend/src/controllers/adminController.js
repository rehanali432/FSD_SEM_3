import User from "../models/User.js";
import Course from "../models/Course.js";
import Assignment from "../models/Assignment.js";
import Submission from "../models/Submission.js";
import { AppError } from "../middleware/errorHandler.js";
import {
  buildPaginationMeta,
  escapeRegex,
  parsePagination,
} from "../utils/queryHelpers.js";

export async function getAdminOverview(_req, res) {
  const [
    usersCount,
    activeStudentsCount,
    coursesCount,
    assignmentsCount,
    submissionsCount,
    ungradedCount,
  ] = await Promise.all([
    User.countDocuments(),
    User.countDocuments({ role: "student", isActive: true }),
    Course.countDocuments(),
    Assignment.countDocuments(),
    Submission.countDocuments(),
    Submission.countDocuments({ status: { $in: ["submitted", "late"] } }),
  ]);

  res.json({
    success: true,
    data: {
      overview: {
        usersCount,
        activeStudentsCount,
        coursesCount,
        assignmentsCount,
        submissionsCount,
        ungradedCount,
      },
    },
  });
}

export async function listAllUsers(req, res) {
  const { search, role } = req.query;
  const { page, limit, skip } = parsePagination(req.query, 15);

  const filter = {};
  if (role && ["student", "admin"].includes(role)) {
    filter.role = role;
  }

  if (search && search.trim()) {
    const regex = new RegExp(escapeRegex(search.trim()), "i");
    filter.$or = [{ name: regex }, { email: regex }, { rollNumber: regex }];
  }

  const [total, users] = await Promise.all([
    User.countDocuments(filter),
    User.find(filter).sort({ createdAt: -1 }).skip(skip).limit(limit),
  ]);

  res.json({
    success: true,
    data: {
      users,
      pagination: buildPaginationMeta(total, page, limit),
    },
  });
}

export async function updateUserAccess(req, res) {
  const targetUser = await User.findById(req.params.id);
  if (!targetUser) {
    throw new AppError("User not found", 404);
  }

  if (targetUser._id.equals(req.user._id)) {
    throw new AppError("You cannot modify your own role or active status", 400);
  }

  if (req.body.role !== undefined) {
    if (!["student", "admin"].includes(req.body.role)) {
      throw new AppError("Role must be student or admin", 400);
    }
    targetUser.role = req.body.role;
  }

  if (req.body.isActive !== undefined) {
    targetUser.isActive = Boolean(req.body.isActive);
  }

  await targetUser.save();

  res.json({
    success: true,
    message: "User access updated",
    data: { user: targetUser },
  });
}

export async function listAllSubmissions(req, res) {
  const { status, assignment, search } = req.query;
  const { page, limit, skip } = parsePagination(req.query, 15);

  const filter = {};

  if (status === "pending_grade") {
    filter.status = { $in: ["submitted", "late"] };
  } else if (status && ["submitted", "late", "graded"].includes(status)) {
    filter.status = status;
  }

  if (assignment) {
    filter.assignment = assignment;
  }

  if (search && search.trim()) {
    const regex = new RegExp(escapeRegex(search.trim()), "i");
    const [matchingUsers, matchingAssignments] = await Promise.all([
      User.find({ $or: [{ name: regex }, { email: regex }, { rollNumber: regex }] }).select(
        "_id"
      ),
      Assignment.find({ title: regex }).select("_id"),
    ]);

    filter.$or = [
      { student: { $in: matchingUsers.map((u) => u._id) } },
      { assignment: { $in: matchingAssignments.map((a) => a._id) } },
    ];
  }

  const [total, submissions] = await Promise.all([
    Submission.countDocuments(filter),
    Submission.find(filter)
      .sort({ submittedAt: -1 })
      .skip(skip)
      .limit(limit)
      .populate("student", "name email rollNumber department semester")
      .populate({
        path: "assignment",
        select: "title dueDate maxMarks course",
        populate: { path: "course", select: "code title colorTag" },
      }),
  ]);

  res.json({
    success: true,
    data: {
      submissions,
      pagination: buildPaginationMeta(total, page, limit),
    },
  });
}
