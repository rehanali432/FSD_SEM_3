require("dotenv").config();
const express = require("express");
const mongoose = require("mongoose");
const path = require("path");

const app = express();

app.use(express.urlencoded({ extended: true }));
app.use(express.json());
app.use(express.static(path.join(__dirname, "public")));

const studentSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    email: { type: String, required: true, trim: true, lowercase: true },
    rollno: { type: Number, required: true },
  },
  { timestamps: true }
);

const Student = mongoose.models.Student || mongoose.model("Student", studentSchema);

app.post("/add-student", async (req, res) => {
  try {
    const student = new Student({
      name: req.body.name,
      email: req.body.email,
      rollno: Number(req.body.rollno),
    });

    await student.save();
    res
      .status(201)
      .send(
        "Student saved successfully! <br><a href='/'>Register another</a> | <a href='/students'>View students</a>"
      );
  } catch (err) {
    res.status(400).send(`Error saving student: ${err.message}`);
  }
});

app.get("/students", async (_req, res) => {
  try {
    const students = await Student.find().sort({ createdAt: -1 });
    res.json(students);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

if (require.main === module) {
  const PORT = Number(process.env.PORT) || 5000;
  const MONGODB_URI = process.env.MONGODB_URI || "mongodb://127.0.0.1:27017/StudentDB";

  mongoose
    .connect(MONGODB_URI)
    .then(() => {
      console.log("MongoDB Connected");
      app.listen(PORT, () => console.log(`Server running on http://localhost:${PORT}`));
    })
    .catch((err) => {
      console.error("MongoDB connection error:", err.message);
      process.exit(1);
    });
}

module.exports = { app, Student };
