import { Router } from "express";
import mongoose from "mongoose";
import Student from "../models/Student.js";
const router = Router();
const fields = ["name", "classLevel", "stream", "interests"];
function payload(body) {
  if (!body || typeof body !== "object" || Array.isArray(body)) return null;
  if (Object.keys(body).some((key) => !fields.includes(key))) return null;
  if (fields.some((key) => typeof body[key] !== "string")) return null;
  return Object.fromEntries(fields.map((key) => [key, body[key].trim()]));
}
function validId(req, res, next) {
  if (!mongoose.isValidObjectId(req.params.id))
    return res.status(400).json({ message: "Invalid student ID" });
  next();
}
router.get("/", async (_req, res, next) => {
  try {
    res.json(await Student.find().sort({ createdAt: -1, _id: -1 }));
  } catch (error) {
    next(error);
  }
});
router.get("/:id", validId, async (req, res, next) => {
  try {
    const student = await Student.findById(req.params.id);
    if (!student) return res.status(404).json({ message: "Student not found" });
    res.json(student);
  } catch (error) {
    next(error);
  }
});
router.post("/", async (req, res, next) => {
  const data = payload(req.body);
  if (!data)
    return res
      .status(400)
      .json({
        message: "Provide name, class, stream, and interests as text only",
      });
  try {
    res.status(201).json(await Student.create(data));
  } catch (error) {
    next(error);
  }
});
router.put("/:id", validId, async (req, res, next) => {
  const data = payload(req.body);
  if (!data)
    return res
      .status(400)
      .json({
        message: "Provide name, class, stream, and interests as text only",
      });
  try {
    const student = await Student.findByIdAndUpdate(req.params.id, data, {
      new: true,
      runValidators: true,
      overwrite: true,
    });
    if (!student) return res.status(404).json({ message: "Student not found" });
    res.json(student);
  } catch (error) {
    next(error);
  }
});
router.delete("/:id", validId, async (req, res, next) => {
  try {
    const student = await Student.findByIdAndDelete(req.params.id);
    if (!student) return res.status(404).json({ message: "Student not found" });
    res.status(204).send();
  } catch (error) {
    next(error);
  }
});
export default router;
