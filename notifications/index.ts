import express from "express";
import prodRouter from "./routes/productsRoute.ts";
import cors from "cors";
const app = express();
app.use(cors());
app.use("/products", prodRouter);
app.listen(":5050");
console.log("server is running...");
