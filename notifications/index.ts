import express from "express";
import { type Request, type Response } from "express";
const app = express();

app.get("/", (req: Request, res: Response) => {});

app.listen(":5000");
