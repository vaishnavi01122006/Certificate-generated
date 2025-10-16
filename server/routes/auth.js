const express = require('express');
const router = express.Router();
const { login, logout, register, verifyEmail, verifyOtp, dashboad, videos, instructor} = require('./authRoutes');
const userAuth = require('../middleware/userAuth.js');

router.post('/register', register);
router.post('/login', login);
router.post('/instructor', instructor);
router.post('/logout', logout);
router.post('/send-verify-otp', userAuth, verifyOtp);
router.post('/verify-account', userAuth, verifyEmail);
router.post('/dashboad', dashboad);
router.post('/videos', videos);

module.exports = router;