const express = require("express");
const router = express.Router();
const cloudinary = require("cloudinary").v2;
const CourseProgress = require("./modals/CourseProgress");
const generateCertificate = require("./certificateGenerator");
const User = require("./modals/User"); // assuming you have User model

// Cloudinary config (set ENV variables)
cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
});

router.post("/generate", async (req, res) => {
  const { userId } = req.body;

  try {
    const progress = await CourseProgress.findOne({ userId });
    if (!progress || !progress.completed) {
      return res.status(400).json({ message: "Course not completed yet" });
    }

    const user = await User.findById(userId);
    const courseName = "Full Course"; // static now, later dynamic

    const filePath = `./temp/cert_${userId}.pdf`;
    await generateCertificate(user.name, courseName, filePath);

    // Upload to Cloudinary
    const uploadRes = await cloudinary.uploader.upload(filePath, {
      folder: "certificates",
      resource_type: "auto",
    });

    // Save certificate URL in progress
    progress.certificateUrl = uploadRes.secure_url;
    await progress.save();

    res.json({ certificateUrl: uploadRes.secure_url });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Certificate generation failed" });
  }
});

module.exports = router;
