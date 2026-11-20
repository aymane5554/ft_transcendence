import app from "./app.js";
import { PORT } from "./config/config.ts";

app.listen(PORT, () => console.log(`listening on port: ${PORT}`));