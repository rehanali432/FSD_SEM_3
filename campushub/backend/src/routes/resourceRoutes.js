import { Router } from "express";
import {
  createResource,
  deleteResource,
  listResources,
  toggleResourcePin,
  updateResource,
} from "../controllers/resourceController.js";
import { protect } from "../middleware/authMiddleware.js";
import { validateRequest } from "../middleware/validateRequest.js";
import { mongoIdParamValidator, resourceValidator } from "../validators/academicValidators.js";

const router = Router();

router.use(protect);

router.get("/", listResources);
router.post("/", resourceValidator, validateRequest, createResource);
router.put("/:id", mongoIdParamValidator(), resourceValidator, validateRequest, updateResource);
router.patch("/:id/pin", mongoIdParamValidator(), validateRequest, toggleResourcePin);
router.delete("/:id", mongoIdParamValidator(), validateRequest, deleteResource);

export default router;
