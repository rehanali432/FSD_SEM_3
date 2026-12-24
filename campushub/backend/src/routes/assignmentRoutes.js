import { Router } from "express";
import {
  createAssignment,
  deleteAssignment,
  getAssignmentById,
  listAssignments,
  updateAssignment,
} from "../controllers/assignmentController.js";
import { submitAssignment } from "../controllers/submissionController.js";
import { protect } from "../middleware/authMiddleware.js";
import { validateRequest } from "../middleware/validateRequest.js";
import {
  assignmentValidator,
  mongoIdParamValidator,
  submissionValidator,
} from "../validators/academicValidators.js";

const router = Router();

router.use(protect);

router.get("/", listAssignments);
router.get("/:id", mongoIdParamValidator(), validateRequest, getAssignmentById);
router.post("/", assignmentValidator, validateRequest, createAssignment);
router.put(
  "/:id",
  mongoIdParamValidator(),
  assignmentValidator,
  validateRequest,
  updateAssignment
);
router.delete("/:id", mongoIdParamValidator(), validateRequest, deleteAssignment);
router.post(
  "/:id/submit",
  mongoIdParamValidator(),
  submissionValidator,
  validateRequest,
  submitAssignment
);

export default router;
