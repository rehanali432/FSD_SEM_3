import Task from "../models/Task.js";
import Course from "../models/Course.js";
import { AppError } from "../middleware/errorHandler.js";
import {
  buildPaginationMeta,
  buildSortOption,
  escapeRegex,
  parsePagination,
} from "../utils/queryHelpers.js";

async function validateOptionalCourse(courseId, user) {
  if (!courseId) return null;
  const course = await Course.findById(courseId);
  if (
    !course ||
    (!course.createdBy.equals(user._id) && !course.isSharedCatalog && user.role !== "admin")
  ) {
    throw new AppError("Selected course was not found", 404);
  }
  return course._id;
}

export async function listTasks(req, res) {
  const { search, completed, priority, course, sort } = req.query;
  const { page, limit, skip } = parsePagination(req.query, 24);

  const filter = { user: req.user._id };

  if (completed === "true") filter.completed = true;
  if (completed === "false") filter.completed = false;
  if (priority && ["low", "medium", "high"].includes(priority)) {
    filter.priority = priority;
  }
  if (course) filter.course = course;

  if (search && search.trim()) {
    const regex = new RegExp(escapeRegex(search.trim()), "i");
    filter.$or = [{ title: regex }, { notes: regex }];
  }

  const sortOption = buildSortOption(
    sort,
    ["dueDate", "priority", "createdAt", "completed"],
    { completed: 1, dueDate: 1, createdAt: -1 }
  );

  const [total, tasks] = await Promise.all([
    Task.countDocuments(filter),
    Task.find(filter)
      .sort(sortOption)
      .skip(skip)
      .limit(limit)
      .populate("course", "code title colorTag"),
  ]);

  res.json({
    success: true,
    data: {
      tasks,
      pagination: buildPaginationMeta(total, page, limit),
    },
  });
}

export async function createTask(req, res) {
  const courseId = await validateOptionalCourse(req.body.course, req.user);

  const task = await Task.create({
    user: req.user._id,
    course: courseId,
    title: req.body.title,
    notes: req.body.notes || "",
    dueDate: req.body.dueDate || null,
    priority: req.body.priority || "medium",
    completed: Boolean(req.body.completed),
    completedAt: req.body.completed ? new Date() : null,
  });

  const populated = await Task.findById(task._id).populate("course", "code title colorTag");

  res.status(201).json({
    success: true,
    message: "Task created successfully",
    data: { task: populated },
  });
}

export async function updateTask(req, res) {
  const task = await Task.findById(req.params.id);
  if (!task || !task.user.equals(req.user._id)) {
    throw new AppError("Task not found", 404);
  }

  if (req.body.course !== undefined) {
    task.course = await validateOptionalCourse(req.body.course, req.user);
  }

  const fields = ["title", "notes", "dueDate", "priority"];
  for (const field of fields) {
    if (req.body[field] !== undefined) {
      task[field] = req.body[field] || (field === "dueDate" ? null : "");
    }
  }

  if (req.body.completed !== undefined) {
    task.completed = Boolean(req.body.completed);
    task.completedAt = task.completed ? new Date() : null;
  }

  await task.save();

  const populated = await Task.findById(task._id).populate("course", "code title colorTag");

  res.json({
    success: true,
    message: "Task updated successfully",
    data: { task: populated },
  });
}

export async function toggleTaskCompletion(req, res) {
  const task = await Task.findById(req.params.id);
  if (!task || !task.user.equals(req.user._id)) {
    throw new AppError("Task not found", 404);
  }

  task.completed = !task.completed;
  task.completedAt = task.completed ? new Date() : null;
  await task.save();

  const populated = await Task.findById(task._id).populate("course", "code title colorTag");

  res.json({
    success: true,
    message: task.completed ? "Task marked complete" : "Task reopened",
    data: { task: populated },
  });
}

export async function deleteTask(req, res) {
  const task = await Task.findById(req.params.id);
  if (!task || !task.user.equals(req.user._id)) {
    throw new AppError("Task not found", 404);
  }

  await task.deleteOne();

  res.json({
    success: true,
    message: "Task deleted successfully",
  });
}
