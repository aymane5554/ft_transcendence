import type { NextFunction, Response } from "express";
import { getHomeData } from "../services/home.service.js";
import type { RequestAuth } from "../utils/types.js";

export async function getHome(req: RequestAuth, res: Response, next: NextFunction) {
  try {
    const userId = req.user?.user_id ?? null;
    const userRole = req.user?.role ?? null;

    const data = await getHomeData(userId, userRole);
    res.status(200).json(data);
  } catch (err) {
    next(err);
  }
}