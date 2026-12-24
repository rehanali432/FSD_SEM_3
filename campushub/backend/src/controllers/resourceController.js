import StudyResource from "../models/StudyResource.js";
import Course from "../models/Course.js";
import { AppError } from "../middleware/errorHandler.js";
import {
  buildPaginationMeta,
  buildSortOption,
  escapeRegex,
  parsePagination,
} from "../utils/queryHelpers.js";

function normalizeTags(rawTags = []) {
  if (!Array.isArray(rawTags)) return [];
  const cleaned = rawTags
    .map((tag) => String(tag).trim().toLowerCase())
    .filter(Boolean);
  return [...new Set(cleaned)].slice(0, 8);
}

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

export async function listResources(req, res) {
  const { search, type, course, tag, pinned, sort } = req.query;
  const { page, limit, skip } = parsePagination(req.query, 20);

  const filter = { user: req.user._id };

  if (type && ["note", "link", "cheatsheet", "paper"].includes(type)) {
    filter.type = type;
  }
  if (course) filter.course = course;
  if (pinned === "true") filter.isPinned = true;
  if (tag && tag.trim()) {
    filter.tags = tag.trim().toLowerCase();
  }

  if (search && search.trim()) {
    const regex = new RegExp(escapeRegex(search.trim()), "i");
    filter.$or = [{ title: regex }, { content: regex }, { tags: regex }];
  }

  const sortOption = buildSortOption(
    sort,
    ["updatedAt", "createdAt", "title"],
    { isPinned: -1, updatedAt: -1 }
  );

  const [total, resources] = await Promise.all([
    StudyResource.countDocuments(filter),
    StudyResource.find(filter)
      .sort(sortOption)
      .skip(skip)
      .limit(limit)
      .populate("course", "code title colorTag"),
  ]);

  res.json({
    success: true,
    data: {
      resources,
      pagination: buildPaginationMeta(total, page, limit),
    },
  });
}

export async function createResource(req, res) {
  const courseId = await validateOptionalCourse(req.body.course, req.user);

  const resource = await StudyResource.create({
    user: req.user._id,
    course: courseId,
    title: req.body.title,
    type: req.body.type || "note",
    content: req.body.content || "",
    resourceUrl: req.body.resourceUrl || "",
    tags: normalizeTags(req.body.tags),
    isPinned: Boolean(req.body.isPinned),
  });

  const populated = await StudyResource.findById(resource._id).populate(
    "course",
    "code title colorTag"
  );

  res.status(201).json({
    success: true,
    message: "Study resource saved",
    data: { resource: populated },
  });
}

export async function updateResource(req, res) {
  const resource = await StudyResource.findById(req.params.id);
  if (!resource || !resource.user.equals(req.user._id)) {
    throw new AppError("Study resource not found", 404);
  }

  if (req.body.course !== undefined) {
    resource.course = await validateOptionalCourse(req.body.course, req.user);
  }

  const fields = ["title", "type", "content", "resourceUrl"];
  for (const field of fields) {
    if (req.body[field] !== undefined) {
      resource[field] = req.body[field];
    }
  }

  if (req.body.tags !== undefined) {
    resource.tags = normalizeTags(req.body.tags);
  }

  if (req.body.isPinned !== undefined) {
    resource.isPinned = Boolean(req.body.isPinned);
  }

  await resource.save();

  const populated = await StudyResource.findById(resource._id).populate(
    "course",
    "code title colorTag"
  );

  res.json({
    success: true,
    message: "Study resource updated",
    data: { resource: populated },
  });
}

export async function toggleResourcePin(req, res) {
  const resource = await StudyResource.findById(req.params.id);
  if (!resource || !resource.user.equals(req.user._id)) {
    throw new AppError("Study resource not found", 404);
  }

  resource.isPinned = !resource.isPinned;
  await resource.save();

  const populated = await StudyResource.findById(resource._id).populate(
    "course",
    "code title colorTag"
  );

  res.json({
    success: true,
    message: resource.isPinned ? "Pinned to study desk" : "Unpinned",
    data: { resource: populated },
  });
}

export async function deleteResource(req, res) {
  const resource = await StudyResource.findById(req.params.id);
  if (!resource || !resource.user.equals(req.user._id)) {
    throw new AppError("Study resource not found", 404);
  }

  await resource.deleteOne();

  res.json({
    success: true,
    message: "Study resource deleted",
  });
}
