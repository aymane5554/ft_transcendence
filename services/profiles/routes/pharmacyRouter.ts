import express, { type Request, type Response, type Router } from "express";
import AuthMiddleware from "../middleware/AuthMiddleware";
import getPharmacy from "../controllers/getPharmacy";
import getPharmacyById from "../controllers/getPharmacById";
import updatePharmacy from "../controllers/updatePharmacy";
import PharmacyMiddleware from "../middleware/PharmacyMiddleware";
import { isPharmacy } from "../controllers/isUsrLoggedin";

export const pharmacyRouter: Router = express.Router();

pharmacyRouter.get("/", AuthMiddleware, PharmacyMiddleware, getPharmacy);
pharmacyRouter.patch("/", AuthMiddleware, PharmacyMiddleware, updatePharmacy);
pharmacyRouter.get(
  "/is_pharmacy_available",
  AuthMiddleware,
  PharmacyMiddleware,
  isPharmacy
);
pharmacyRouter.get("/:id", getPharmacyById);
