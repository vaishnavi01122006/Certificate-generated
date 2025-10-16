const express = require('express');
const router = express.Router();
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const mongoose = require("mongoose");
const cloudinary = require("cloudinary").v2;

const User = require('./modals/User');  
const jwtSecret = process.env.JWT_SECRET;

// 🔹 Cloudinary Config
cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
});

// ------------------ Page Routes ------------------
router.get('/', (req, res) => {
  res.render('index', { title: "Parulekar" });
});

router.get('/register', (req, res) => {
  res.render('register', { title: "Learner Registration" });
});

router.get("/instructor", (req, res) => {
    res.render("instructor");
});



router.get('/otp', (req, res) => {
  res.render('otp', { title: "Verify OTP" });
});

router.get('/verify-account', (req, res) => {
  res.render('verify-account', { title: "Account Verified" });
});

router.get('/login', (req, res) => {
  res.render('login', { title: 'Login Page' });
});

router.get('/dashboad', (req, res) => {   
  res.render('dashboad', { title: 'Dashboad' });
});


router.get('/videos', async (req, res) => {
  try {
    const result = await cloudinary.search
      .expression("resource_type:video AND folder:videos") 
      .sort_by("created_at", "desc")
      .with_field("context")  
      .max_results(20)
      .execute();

    const videos = result.resources.map(v => ({
    title:
    v.context?.caption ||                
    v.public_id.split("/").pop(),        
    description:
    v.context?.alt ||                    
    "No description available",
  url: v.secure_url
}));

    res.render('videos', { title: 'Videos', videos,   user: req.user });
  } catch (err) {
    console.error("Cloudinary Fetch Error:", err);
    res.render('videos', { title: 'Videos', videos: [] });
  }
});

module.exports = router;
