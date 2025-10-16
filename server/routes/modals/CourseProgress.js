const mongoose = require("mongoose");

const courseProgressSchema = new mongoose.Schema({
  userId: { 
    type: mongoose.Schema.Types.ObjectId, 
    ref: "User", 
    required: true 
  },
  courseId: {
    type: String, // Cloudinary folder name or custom course ID
    required: true
  },
  videoWatched: { type: Boolean, default: false }, // only one video per course
  completed: { type: Boolean, default: false },
  certificateUrl: { type: String, default: null }
}, { timestamps: true });

module.exports = mongoose.model("CourseProgress", courseProgressSchema);
