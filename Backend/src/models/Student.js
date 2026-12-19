import mongoose from "mongoose";
const studentSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
      minlength: 2,
      maxlength: 100,
    },
    classLevel: { type: String, required: true, enum: ["XI", "XII"] },
    stream: {
      type: String,
      required: true,
      enum: ["Science PCM", "Science PCB", "Commerce", "Arts/Humanities"],
    },
    interests: {
      type: String,
      required: true,
      trim: true,
      minlength: 2,
      maxlength: 500,
    },
  },
  { timestamps: true },
);
export default mongoose.model("Student", studentSchema);
