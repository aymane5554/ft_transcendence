import { Router } from "express";
import { authMiddleware } from "../middleware/auth.js";
import { getHome } from "../controllers/home.controller.js";

const router = Router();
router.get("/", authMiddleware, getHome); // auth is optional here, so no requireAuth

export default router;