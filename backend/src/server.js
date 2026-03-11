import "./config/env.js"; // Load dotenv first — must be imported before anything else
import app from "./app.js";
import db from "./config/db.js";
import env from "./config/env.js";

const startServer = async () => {
  await db.connect();

  app.listen(env.PORT, () => {
    console.log(`🚀 Server running on http://localhost:${env.PORT}`);
    console.log(`📦 Environment: ${env.NODE_ENV}`);
  });
};

startServer();
