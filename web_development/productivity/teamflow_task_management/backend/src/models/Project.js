const mongoose = require("mongoose");

const projectSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, "Project title is required"],
      trim: true,
      maxlength: [100, "Project title cannot exceed 100 characters"],
    },
    description: {
      type: String,
      required: [true, "Description is required"],
      trim: true,
      maxlength: [1000, "Description cannot exceed 1000 characters"],
    },
    category: {
      type: String,
      enum: ["Web App", "AI Tool", "Research", "Internal"],
      default: "Web App",
    },
    status: {
      type: String,
      enum: ["Planned", "Active", "Completed", "On Hold"],
      default: "Planned",
    },
    startDate: {
      type: Date,
    },
    deadline: {
      type: Date,
      required: [true, "Deadline is required"],
    },
    members: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
      },
    ],
    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
  },
  { timestamps: true }
);

projectSchema.index({ title: "text", description: "text" });

module.exports = mongoose.model("Project", projectSchema);
