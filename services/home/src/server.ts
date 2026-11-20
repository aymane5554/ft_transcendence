import { PORT } from "./config/config";
import app from "./app";

app.listen(PORT, () => {
  console.log(`HOME API running on Port: ${PORT}`);
});