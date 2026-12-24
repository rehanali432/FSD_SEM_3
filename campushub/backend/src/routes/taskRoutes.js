import { Router } from "express";
import {
  createTask,
  deleteTask,
  listTasks,
  toggleTaskCompletion,
  updateTask,
} from "../controllers/taskController.js";
import { protect } from "../middleware/authMiddleware.js";
import { validateRequest } from "../middleware/validateRequest.js";
import { mongoIdParamValidator, taskValidator } from "../validators/academicValidators.js";

const router = Router();

router.use(protect);

router.get("/", listTasks);
router.post("/", taskValidator, validateRequest, createTask);
router.put("/:id", mongoIdParamValidator(), taskValidator, validateRequest, updateTask);
router.patch("/:id/toggle", mongoIdParamValidator(), validateRequest, toggleTaskCompletion);
router.delete("/:id", mongoIdParamValidator(), validateRequest, deleteTask);

export default router;
