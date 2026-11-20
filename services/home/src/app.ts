import cookieParser from "cookie-parser";
import cors from "cors";
import express from "express";
import { FRONTEND_URL } from "./config/config.js";
import { errorHandler } from "./middleware/error.js";
import routes from "./routes/index.js";

const app = express();

app.use(cors({ origin: FRONTEND_URL, credentials: true }));
app.use(express.json());
app.use(cookieParser());

app.use(routes);
app.use(errorHandler);

export default app;