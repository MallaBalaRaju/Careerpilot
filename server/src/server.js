import { app } from "./app.js";
import { connectToDatabase } from "./db.js";

const port = process.env.PORT || 3001;

try {
  await connectToDatabase(process.env.MONGODB_URI);
  app.listen(port, "127.0.0.1", () => {
    console.log(`CareerPilot API listening on port ${port}`);
  });
} catch (error) {
  console.error("Could not start CareerPilot API:", error);
  process.exitCode = 1;
}
