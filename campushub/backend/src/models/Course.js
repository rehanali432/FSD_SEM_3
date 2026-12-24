import mongoose from "mongoose";

export const COURSE_COLOR_PALETTE = [
  "#14534D",
  "#1D4ED8",
  "#B45309",
  "#7C2D12",
  "#374151",
  "#0F766E",
];

const courseSchema = new mongoose.Schema(
  {
    code: {
      type: String,
      required: [true, "Course code is required"],
      trim: true,
      uppercase: true,
      maxlength: [20, "Course code cannot exceed 20 characters"],
    },
    title: {
      type: String,
      required: [true, "Course title is required"],
      trim: true,
      maxlength: [120, "Course title cannot exceed 120 characters"],
    },
    instructor: {
      type: String,
      required: [true, "Instructor name is required"],
      trim: true,
      maxlength: [80, "Instructor name cannot exceed 80 characters"],
    },
    credits: {
      type: Number,
      min: [1, "Credits must be at least 1"],
      max: [6, "Credits cannot exceed 6"],
      default: 4,
    },
    semester: {
      type: Number,
      min: [1, "Semester must be between 1 and 8"],
      max: [8, "Semester must be between 1 and 8"],
      default: 3,
    },
    colorTag: {
      type: String,
      enum: COURSE_COLOR_PALETTE,
      default: "#14534D",
    },
    syllabusSummary: {
      type: String,
      trim: true,
      maxlength: [600, "Syllabus summary cannot exceed 600 characters"],
      default: "",
    },
    isSharedCatalog: {
      type: Boolean,
      default: false,
    },
    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },
  },
  {
    timestamps: true,
  }
);

courseSchema.index({ createdBy: 1, semester: 1 });
courseSchema.index({ isSharedCatalog: 1, semester: 1 });

const Course = mongoose.model("Course", courseSchema);

export default Course;
