import { Router } from "express";
import listPharmacy from "./listPharmacy.routes"
import home from "./home.routes"

const router = Router()
router.use("/api/pharmacies", listPharmacy);
router.use("/api/home", home);
export default router