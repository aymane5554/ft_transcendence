import cors from "cors"
import express from "express"
import { FRONTEND_URL} from "./config/config.ts"
import routes from "./routes/index.ts"
import { errorHandler } from "./middleware/error.ts"

const app = express()
app.use(cors({origin: FRONTEND_URL, credentials: true}))
app.use(express.json())
app.use(routes)
app.use(errorHandler);

export default app;