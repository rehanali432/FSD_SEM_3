import { body, param } from "express-validator";
import { COURSE_COLOR_PALETTE } from "../models/Course.js";

export const mongoIdParamValidator = (field = "id") => [
  param(field).isMongoId().withMessage(`Invalid ${field} identifier`),
];

export const courseValidator = [
  body("code")
    .trim()
    .notEmpty()
    .withMessage("Course code is required")
    .isLength({ max: 20 })
    .withMessage("Course code cannot exceed 20 characters"),
  body("title")
    .trim()
    .notEmpty()
    .withMessage("Course title is required")
    .isLength({ max: 120 })
    .withMessage("Course title cannot exceed 120 characters"),
  body("instructor")
    .trim()
    .notEmpty()
    .withMessage("Instructor name is required")
    .isLength({ max: 80 })
    .withMessage("Instructor name cannot exceed 80 characters"),
  body("credits")
    .optional()
    .isInt({ min: 1, max: 6 })
    .withMessage("Credits must be between 1 and 6")
    .toInt(),
  body("semester")
    .optional()
    .isInt({ min: 1, max: 8 })
    .withMessage("Semester must be between 1 and 8")
    .toInt(),
  body("colorTag")
    .optional()
    .isIn(COURSE_COLOR_PALETTE)
    .withMessage("Unsupported course color tag"),
  body("syllabusSummary")
    .optional()
    .trim()
    .isLength({ max: 600 })
    .withMessage("Syllabus summary cannot exceed 600 characters"),
  body("isSharedCatalog").optional().isBoolean().toBoolean(),
];

export const assignmentValidator = [
  body("title")
    .trim()
    .notEmpty()
    .withMessage("Assignment title is required")
    .isLength({ max: 140 })
    .withMessage("Assignment title cannot exceed 140 characters"),
  body("description")
    .trim()
    .notEmpty()
    .withMessage("Assignment description is required")
    .isLength({ max: 2000 })
    .withMessage("Description cannot exceed 2000 characters"),
  body("course").isMongoId().withMessage("Please choose a valid course"),
  body("dueDate").isISO8601().withMessage("Please provide a valid due date"),
  body("maxMarks")
    .optional()
    .isInt({ min: 1, max: 1000 })
    .withMessage("Maximum marks must be between 1 and 1000")
    .toInt(),
  body("priority")
    .optional()
    .isIn(["low", "medium", "high"])
    .withMessage("Priority must be low, medium, or high"),
  body("resourceUrl")
    .optional({ values: "falsy" })
    .trim()
    .isURL({ protocols: ["http", "https"], require_protocol: true })
    .withMessage("Resource URL must start with http:// or https://"),
];

export const submissionValidator = [
  body("submissionText")
    .trim()
    .notEmpty()
    .withMessage("Submission response is required")
    .isLength({ max: 4000 })
    .withMessage("Submission response cannot exceed 4000 characters"),
  body("attachmentUrl")
    .optional({ values: "falsy" })
    .trim()
    .isURL({ protocols: ["http", "https"], require_protocol: true })
    .withMessage("Attachment URL must start with http:// or https://"),
];

export const gradeSubmissionValidator = [
  body("score")
    .isFloat({ min: 0 })
    .withMessage("Score must be a non-negative number")
    .toFloat(),
  body("feedback")
    .optional()
    .trim()
    .isLength({ max: 1000 })
    .withMessage("Feedback cannot exceed 1000 characters"),
];

export const taskValidator = [
  body("title")
    .trim()
    .notEmpty()
    .withMessage("Task title is required")
    .isLength({ max: 160 })
    .withMessage("Task title cannot exceed 160 characters"),
  body("notes")
    .optional()
    .trim()
    .isLength({ max: 500 })
    .withMessage("Notes cannot exceed 500 characters"),
  body("course")
    .optional({ values: "falsy" })
    .isMongoId()
    .withMessage("Invalid course reference"),
  body("dueDate")
    .optional({ values: "falsy" })
    .isISO8601()
    .withMessage("Invalid due date"),
  body("priority")
    .optional()
    .isIn(["low", "medium", "high"])
    .withMessage("Priority must be low, medium, or high"),
  body("completed").optional().isBoolean().toBoolean(),
];

export const resourceValidator = [
  body("title")
    .trim()
    .notEmpty()
    .withMessage("Resource title is required")
    .isLength({ max: 160 })
    .withMessage("Title cannot exceed 160 characters"),
  body("type")
    .optional()
    .isIn(["note", "link", "cheatsheet", "paper"])
    .withMessage("Type must be note, link, cheatsheet, or paper"),
  body("content")
    .optional()
    .trim()
    .isLength({ max: 8000 })
    .withMessage("Content cannot exceed 8000 characters"),
  body("resourceUrl")
    .optional({ values: "falsy" })
    .trim()
    .isURL({ protocols: ["http", "https"], require_protocol: true })
    .withMessage("Resource URL must start with http:// or https://"),
  body("course")
    .optional({ values: "falsy" })
    .isMongoId()
    .withMessage("Invalid course reference"),
  body("tags").optional().isArray({ max: 8 }).withMessage("Up to 8 tags are allowed"),
  body("isPinned").optional().isBoolean().toBoolean(),
];
