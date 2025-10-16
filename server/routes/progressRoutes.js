const express = require("express");
const router = express.Router();
const CourseProgress = require("../models/CourseProgress");

// Dummy certificate generator (replace with real PDF logic later)
async function generateCertificate(userId, courseId) {
  return `https://cloudinary.com/certificates/${userId}_${courseId}.pdf`;
}

// Mark video as watched
router.post("/watch", async (req, res) => {
  const { userId, courseId } = req.body;

  try {
    let progress = await CourseProgress.findOne({ userId, courseId });

    if (!progress) {
      progress = new CourseProgress({ userId, courseId });
    }

    // Mark video as watched
    progress.videoWatched = true;

    // Since only 1 video → course is completed
    if (!progress.completed) {
      progress.completed = true;
      progress.certificateUrl = await generateCertificate(userId, courseId);
    }

    await progress.save();
    res.json(progress);

  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Error saving progress" });
  }
});

module.exports = router;
