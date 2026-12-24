import { Router } from "express";
import {
  changePassword,
  getCurrentUser,
  login,
  register,
  updateProfile,
} from "../controllers/authController.js";
import { protect } from "../middleware/authMiddleware.js";
import { validateRequest } from "../middleware/validateRequest.js";
import {
  changePasswordValidator,
  loginValidator,
  registerValidator,
  updateProfileValidator,
} from "../validators/authValidators.js";

const router = Router();

router.post("/register", registerValidator, validateRequest, register);
router.post("/login", loginValidator, validateRequest, login);
router.get("/me", protect, getCurrentUser);
router.put("/profile", protect, updateProfileValidator, validateRequest, updateProfile);
router.put("/password", protect, changePasswordValidator, validateRequest, changePassword);

export default router;
