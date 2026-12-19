import "dotenv/config";
import express from "express";
import cors from "cors";
import mongoose from "mongoose";
import studentRoutes from "./routes/students.js";

const app = express();
app.use(cors({ origin: process.env.CLIENT_ORIGIN || "http://localhost:5173" }));
app.use(express.json({ limit: "20kb" }));
app.get("/api/health", (_req, res) => res.json({ status: "ok" }));
app.use("/api/students", studentRoutes);
app.use((_req, res) => res.status(404).json({ message: "Route not found" }));
app.use((error, _req, res, _next) => {
  if (error.name === "ValidationError")
    return res.status(400).json({
      message: Object.values(error.errors)
        .map((item) => item.message)
        .join("; "),
    });
  if (error instanceof SyntaxError && error.status === 400)
    return res.status(400).json({ message: "Invalid JSON" });
  console.error(error);
  res.status(500).json({ message: "Something went wrong" });
});
const uri = process.env.MONGODB_URI;
if (!uri) {
  console.error("MONGODB_URI is required. See .env.example");
  process.exit(1);
}
mongoose
  .connect(uri)
  .then(() => {
    app.listen(Number(process.env.PORT) || 5001, () =>
      console.log(`API listening on ${process.env.PORT || 5001}`),
    );
  })
  .catch((error) => {
    console.error("MongoDB connection failed:", error.message);
    process.exit(1);
  });
