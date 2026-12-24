import { Router } from "express";
import mongoose from "mongoose";
import { Application } from "../models/Application.js";

export const applicationsRouter = Router();

const fieldLimits = { company: 160, position: 160, status: 20, jobUrl: 2048, location: 160, appliedAt: 10, notes: 5000, resumeVersion: 160 };
function validatedFields(body) {
  if (!body || typeof body !== "object" || Array.isArray(body)) return null;
  const result = {};
  for (const [key, value] of Object.entries(body)) {
    if (!Object.hasOwn(fieldLimits, key)) return null;
    if (key === "appliedAt" && value === null) { result[key] = null; continue; }
    if (typeof value !== "string" || value.length > fieldLimits[key]) return null;
    if (key === "appliedAt" && (!/^\d{4}-\d{2}-\d{2}$/.test(value) || !Number.isFinite(Date.parse(value)) || new Date(value).toISOString().slice(0, 10) !== value)) return null;
    if (key === "jobUrl" && value.trim()) {
      try { if (!["http:", "https:"].includes(new URL(value).protocol)) return null; }
      catch { return null; }
    }
    result[key] = value;
  }
  return result;
}

applicationsRouter.get("/", async (_req, res, next) => {
  try {
    const applications = await Application.find().sort({ updatedAt: -1 });
    res.json(applications);
  } catch (error) {
    next(error);
  }
});

applicationsRouter.get("/:id", async (req, res, next) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({ error: "Invalid application ID" });
    }
    const application = await Application.findById(req.params.id);
    if (!application) {
      return res.status(404).json({ error: "Application not found" });
    }
    return res.json(application);
  } catch (error) {
    return next(error);
  }
});

applicationsRouter.post("/", async (req, res, next) => {
  try {
    const values = validatedFields(req.body);
    if (!values) return res.status(400).json({ error: "Invalid application fields" });
    const application = await Application.create(values);
    return res.status(201).json(application);
  } catch (error) {
    return next(error);
  }
});

applicationsRouter.patch("/:id", async (req, res, next) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({ error: "Invalid application ID" });
    }
    const values = validatedFields(req.body);
    if (!values || !Object.keys(values).length) return res.status(400).json({ error: "Invalid application fields" });
    const application = await Application.findByIdAndUpdate(
      req.params.id,
      { $set: values },
      { new: true, runValidators: true },
    );
    if (!application) {
      return res.status(404).json({ error: "Application not found" });
    }
    return res.json(application);
  } catch (error) {
    return next(error);
  }
});

applicationsRouter.delete("/:id", async (req, res, next) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({ error: "Invalid application ID" });
    }
    const application = await Application.findByIdAndDelete(req.params.id);
    if (!application) {
      return res.status(404).json({ error: "Application not found" });
    }
    return res.status(204).end();
  } catch (error) {
    return next(error);
  }
});
