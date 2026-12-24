import mongoose from "mongoose";

const studyResourceSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },
    course: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Course",
      default: null,
      index: true,
    },
    title: {
      type: String,
      required: [true, "Resource title is required"],
      trim: true,
      maxlength: [160, "Title cannot exceed 160 characters"],
    },
    type: {
      type: String,
      enum: ["note", "link", "cheatsheet", "paper"],
      default: "note",
    },
    content: {
      type: String,
      trim: true,
      maxlength: [8000, "Content cannot exceed 8000 characters"],
      default: "",
    },
    resourceUrl: {
      type: String,
      trim: true,
      default: "",
    },
    tags: {
      type: [String],
      default: [],
    },
    isPinned: {
      type: Boolean,
      default: false,
    },
  },
  {
    timestamps: true,
  }
);

studyResourceSchema.index({ user: 1, isPinned: -1, updatedAt: -1 });

const StudyResource = mongoose.model("StudyResource", studyResourceSchema);

export default StudyResource;
