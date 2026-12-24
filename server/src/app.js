import express from "express";
import mongoose from "mongoose";
import { applicationsRouter } from "./routes/applications.js";

export const app = express();

app.use(express.json());
app.use("/api/applications", applicationsRouter);

app.use((error, _req, res, _next) => {
  if (error instanceof mongoose.Error.ValidationError) {
    return res.status(400).json({ error: error.message });
  }
  if (error instanceof mongoose.Error.CastError || error.type === "entity.parse.failed") {
    return res.status(400).json({ error: "Invalid request" });
  }

  console.error(error);
  return res.status(500).json({ error: "Internal server error" });
});
