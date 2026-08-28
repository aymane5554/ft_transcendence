import express, { type Request, type Response, type Router } from "express";

export const pharmacyRouter: Router = express.Router();

pharmacyRouter.get("/:id", (req: Request, res: Response) => {});
pharmacyRouter.get("/");
pharmacyRouter.patch("/");
