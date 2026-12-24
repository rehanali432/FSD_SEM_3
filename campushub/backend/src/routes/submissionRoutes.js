import { Router } from "express";
import {
  gradeSubmission,
  listMySubmissions,
} from "../controllers/submissionController.js";
import { protect } from "../middleware/authMiddleware.js";
import { requireAdmin } from "../middleware/roleMiddleware.js";
import { validateRequest } from "../middleware/validateRequest.js";
import {
  gradeSubmissionValidator,
  mongoIdParamValidator,
} from "../validators/academicValidators.js";

const router = Router();

router.use(protect);

router.get("/mine", listMySubmissions);
router.patch(
  "/:id/grade",
  requireAdmin,
  mongoIdParamValidator(),
  gradeSubmissionValidator,
  validateRequest,
  gradeSubmission
);

export default router;
