const express = require("express");
const router = express.Router();
const cloudinary = require("cloudinary").v2;

cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
});


router.get("/videos", async (req, res) => {
  try {
    const result = await cloudinary.search
      .expression("resource_type:video AND folder:videos") 
      .sort_by("created_at", "desc")
      .max_results(20)
      .with_field("context")
      .execute();

    
   const videos = result.resources.map(v => ({
  title: v.context?.caption || v.public_id.split("/").pop(),
  description: v.context?.alt || "No description available",
  url: v.secure_url
}));



    res.render("video", { videos }); // pass to EJS
  } catch (error) {
    console.error("Error fetching videos:", error);
    res.status(500).send("Error fetching videos");
  }
});

module.exports = router;
