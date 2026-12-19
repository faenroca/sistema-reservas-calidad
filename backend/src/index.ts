import "dotenv/config";
import { app } from "./app";
import { initDb } from "./db";

const PORT = Number(process.env.PORT) || 3001;

initDb()
  .then(() => {
    app.listen(PORT, () => {
      console.log(`API corriendo en http://localhost:${PORT}`);
    });
  })
  .catch((err) => {
    console.error("Error iniciando la BD:", err);
    process.exit(1);
  });