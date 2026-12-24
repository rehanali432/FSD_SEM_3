import { Router } from "express";
import {
  getAdminOverview,
  listAllSubmissions,
  listAllUsers,
  updateUserAccess,
} from "../controllers/adminController.js";
import { protect } from "../middleware/authMiddleware.js";
import { requireAdmin } from "../middleware/roleMiddleware.js";
import { validateRequest } from "../middleware/validateRequest.js";
import { mongoIdParamValidator } from "../validators/academicValidators.js";

const router = Router();

router.use(protect, requireAdmin);

router.get("/overview", getAdminOverview);
router.get("/users", listAllUsers);
router.patch("/users/:id", mongoIdParamValidator(), validateRequest, updateUserAccess);
router.get("/submissions", listAllSubmissions);

export default router;
