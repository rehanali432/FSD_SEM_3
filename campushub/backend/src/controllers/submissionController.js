import Assignment from "../models/Assignment.js";
import Course from "../models/Course.js";
import Submission from "../models/Submission.js";
import { AppError } from "../middleware/errorHandler.js";

export async function submitAssignment(req, res) {
  const assignment = await Assignment.findById(req.params.id);
  if (!assignment || !assignment.isPublished) {
    throw new AppError("Assignment not found", 404);
  }

  const courseDoc = await Course.findById(assignment.course);
  const canAccessCourse =
    courseDoc &&
    (courseDoc.isSharedCatalog ||
      courseDoc.createdBy.equals(req.user._id) ||
      req.user.role === "admin");

  if (!canAccessCourse) {
    throw new AppError("You do not have access to this assignment", 403);
  }

  const existing = await Submission.findOne({
    assignment: assignment._id,
    student: req.user._id,
  });

  if (existing && existing.status === "graded") {
    throw new AppError("This submission has already been graded and cannot be overwritten", 400);
  }

  const now = new Date();
  const submissionStatus = now > new Date(assignment.dueDate) ? "late" : "submitted";

  const submission = await Submission.findOneAndUpdate(
    { assignment: assignment._id, student: req.user._id },
    {
      $set: {
        submissionText: req.body.submissionText,
        attachmentUrl: req.body.attachmentUrl || "",
        status: submissionStatus,
        submittedAt: now,
      },
    },
    {
      new: true,
      upsert: true,
      runValidators: true,
      setDefaultsOnInsert: true,
    }
  );

  res.status(existing ? 200 : 201).json({
    success: true,
    message:
      submissionStatus === "late"
        ? "Assignment submitted (marked late past deadline)"
        : "Assignment submitted successfully",
    data: { submission },
  });
}

export async function listMySubmissions(req, res) {
  const submissions = await Submission.find({ student: req.user._id })
    .sort({ submittedAt: -1 })
    .populate({
      path: "assignment",
      select: "title dueDate maxMarks course",
      populate: { path: "course", select: "code title colorTag" },
    });

  res.json({
    success: true,
    data: { submissions },
  });
}

export async function gradeSubmission(req, res) {
  const submission = await Submission.findById(req.params.id).populate(
    "assignment",
    "maxMarks title"
  );

  if (!submission) {
    throw new AppError("Submission not found", 404);
  }

  const maxMarks = submission.assignment?.maxMarks ?? 100;
  if (req.body.score > maxMarks) {
    throw new AppError(`Score cannot exceed maximum marks (${maxMarks})`, 400);
  }

  submission.score = req.body.score;
  submission.feedback = req.body.feedback || "";
  submission.status = "graded";
  submission.gradedBy = req.user._id;

  await submission.save();

  const populated = await Submission.findById(submission._id)
    .populate("student", "name email rollNumber")
    .populate({
      path: "assignment",
      select: "title dueDate maxMarks course",
      populate: { path: "course", select: "code title colorTag" },
    });

  res.json({
    success: true,
    message: "Submission graded successfully",
    data: { submission: populated },
  });
}
