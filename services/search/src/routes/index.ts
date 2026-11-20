import { Router } from "express";
import products from "./products.routes.ts";
import search from "./search.routes.ts"

const router = Router()
router.use("/products", products)
router.use("/search", search)

export default router;