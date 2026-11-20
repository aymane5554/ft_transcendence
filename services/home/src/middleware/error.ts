import type { NextFunction, Request, Response } from "express";
import type { RequestAuth } from "../utils/types";

export function errorHandler(err: Error, req: RequestAuth, res: Response, next: NextFunction) {
  console.error(err.message);
  res.status(500).json({ error: "internal server error" });
}