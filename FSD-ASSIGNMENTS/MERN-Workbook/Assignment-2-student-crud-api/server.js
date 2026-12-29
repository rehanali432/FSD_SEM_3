require("dotenv").config();
const express = require("express");
const mongoose = require("mongoose");

const app = express();
app.use(express.json());

const studentSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    email: { type: String, required: true, trim: true, lowercase: true },
    rollno: { type: Number, required: true },
  },
  { timestamps: true }
);

const Student = mongoose.models.Student || mongoose.model("Student", studentSchema);

// CREATE
app.post("/students", async (req, res) => {
  try {
    const student = await Student.create({
      name: req.body.name,
      email: req.body.email,
      rollno: req.body.rollno,
    });
    res.status(201).json(student);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

// READ ALL
app.get("/students", async (_req, res) => {
  try {
    const students = await Student.find().sort({ rollno: 1 });
    res.json(students);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// READ ONE
app.get("/students/:id", async (req, res) => {
  try {
    const student = await Student.findById(req.params.id);
    if (!student) {
      return res.status(404).json({ message: "Student not found" });
    }
    return res.json(student);
  } catch {
    return res.status(400).json({ message: "Invalid student ID" });
  }
});

// UPDATE
app.put("/students/:id", async (req, res) => {
  try {
    const student = await Student.findByIdAndUpdate(
      req.params.id,
      {
        name: req.body.name,
        email: req.body.email,
        rollno: req.body.rollno,
      },
      { new: true, runValidators: true }
    );
    if (!student) {
      return res.status(404).json({ message: "Student not found" });
    }
    return res.json(student);
  } catch (err) {
    return res.status(400).json({ message: err.message });
  }
});

// DELETE
app.delete("/students/:id", async (req, res) => {
  try {
    const student = await Student.findByIdAndDelete(req.params.id);
    if (!student) {
      return res.status(404).json({ message: "Student not found" });
    }
    return res.json({ message: "Student deleted successfully" });
  } catch {
    return res.status(400).json({ message: "Invalid student ID" });
  }
});

if (require.main === module) {
  const PORT = Number(process.env.PORT) || 5000;
  const MONGODB_URI = process.env.MONGODB_URI || "mongodb://127.0.0.1:27017/StudentDB";

  mongoose
    .connect(MONGODB_URI)
    .then(() => {
      console.log("MongoDB Connected");
      app.listen(PORT, () => console.log(`API running on http://localhost:${PORT}`));
    })
    .catch((err) => {
      console.error("MongoDB connection error:", err.message);
      process.exit(1);
    });
}

module.exports = { app, Student };
