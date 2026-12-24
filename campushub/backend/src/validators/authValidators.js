import { body } from "express-validator";

export const registerValidator = [
  body("name")
    .trim()
    .isLength({ min: 2, max: 80 })
    .withMessage("Full name must be between 2 and 80 characters"),
  body("email")
    .trim()
    .isEmail()
    .withMessage("Please enter a valid email address")
    .normalizeEmail(),
  body("password")
    .isLength({ min: 6, max: 72 })
    .withMessage("Password must be at least 6 characters"),
  body("rollNumber")
    .optional({ values: "falsy" })
    .trim()
    .isLength({ max: 30 })
    .withMessage("Roll number cannot exceed 30 characters"),
  body("department")
    .optional({ values: "falsy" })
    .trim()
    .isLength({ max: 80 })
    .withMessage("Department cannot exceed 80 characters"),
  body("semester")
    .optional()
    .isInt({ min: 1, max: 8 })
    .withMessage("Semester must be a number between 1 and 8")
    .toInt(),
];

export const loginValidator = [
  body("email")
    .trim()
    .isEmail()
    .withMessage("Please enter a valid email address")
    .normalizeEmail(),
  body("password").notEmpty().withMessage("Password is required"),
];

export const updateProfileValidator = [
  body("name")
    .optional()
    .trim()
    .isLength({ min: 2, max: 80 })
    .withMessage("Name must be between 2 and 80 characters"),
  body("rollNumber")
    .optional()
    .trim()
    .isLength({ max: 30 })
    .withMessage("Roll number cannot exceed 30 characters"),
  body("department")
    .optional()
    .trim()
    .isLength({ min: 2, max: 80 })
    .withMessage("Department must be between 2 and 80 characters"),
  body("semester")
    .optional()
    .isInt({ min: 1, max: 8 })
    .withMessage("Semester must be between 1 and 8")
    .toInt(),
  body("bio")
    .optional()
    .trim()
    .isLength({ max: 300 })
    .withMessage("Bio cannot exceed 300 characters"),
];

export const changePasswordValidator = [
  body("currentPassword").notEmpty().withMessage("Current password is required"),
  body("newPassword")
    .isLength({ min: 6, max: 72 })
    .withMessage("New password must be at least 6 characters"),
];
