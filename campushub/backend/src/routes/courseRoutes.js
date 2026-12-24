import { Router } from "express";
import {
  createCourse,
  deleteCourse,
  getCourseById,
  listCourses,
  updateCourse,
} from "../controllers/courseController.js";
import { protect } from "../middleware/authMiddleware.js";
import { validateRequest } from "../middleware/validateRequest.js";
import { courseValidator, mongoIdParamValidator } from "../validators/academicValidators.js";

const router = Router();

router.use(protect);

router.get("/", listCourses);
router.get("/:id", mongoIdParamValidator(), validateRequest, getCourseById);
router.post("/", courseValidator, validateRequest, createCourse);
router.put("/:id", mongoIdParamValidator(), courseValidator, validateRequest, updateCourse);
router.delete("/:id", mongoIdParamValidator(), validateRequest, deleteCourse);

export default router;
