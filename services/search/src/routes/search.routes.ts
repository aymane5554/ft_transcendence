import { Router } from "express";
import { getResults } from "../controllers/search.controller.ts";


const router = Router()
router.get("/", getResults)

export default router
