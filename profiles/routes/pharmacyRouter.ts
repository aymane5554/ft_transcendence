import express, { type Request, type Response, type Router } from "express";
import AuthMiddleware from "../middleware/AuthMiddleware.ts";
import getPharmacy from "../controllers/getPharmacy.ts";
import getPharmacyById from "../controllers/getPharmacById.ts";
import updatePharmacy from "../controllers/updatePharmacy.ts";
import PharmacyMiddleware from "../middleware/PharmacyMiddleware.ts";

export const pharmacyRouter: Router = express.Router();

pharmacyRouter.get("/:id", getPharmacyById);
pharmacyRouter.get("/", AuthMiddleware, PharmacyMiddleware, getPharmacy);
pharmacyRouter.patch("/", AuthMiddleware, PharmacyMiddleware, updatePharmacy);
