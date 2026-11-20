import { Router } from "express";
import { postPharmacy } from "../controllers/pharmacies.controller";
import { authMiddleware, requireAuth } from "../middleware/auth";

const router = Router()
router.post("/", authMiddleware, requireAuth, postPharmacy)

export default router