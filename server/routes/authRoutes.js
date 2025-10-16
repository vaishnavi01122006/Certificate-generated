const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const User = require('../routes/modals/User');
const transporter = require('./config/nodemailer');

const jwtSecret = process.env.JWT_SECRET;

// ================== REGISTER ==================
const register = async (req, res) => {
  const { email, password } = req.body;
  if (!email || !password) {
    return res.json({ success: false, message: 'Missing details' });
  }

  try {
    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res.json({ success: false, message: "User already exists" });
    }

    const hashedPassword = await bcrypt.hash(password, 10);
    const user = new User({ email, password: hashedPassword });
    await user.save();

    const token = jwt.sign({ id: user._id }, jwtSecret, { expiresIn: '7d' });

    res.cookie('token', token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: process.env.NODE_ENV === 'production' ? 'none' : 'lax',
      maxAge: 7 * 24 * 60 * 60 * 1000,
    });

    await transporter.sendMail({
      from: process.env.SENDER_EMAIL,
      to: email,
      subject: 'Welcome to Vaish Stack',
      text: `Welcome to Vaish Stack website. Your account has been created with email id: ${email}`
    });

    return res.json({ success: true, message: 'User registered successfully' });
  } catch (error) {
    return res.json({ success: false, message: error.message });
  }
};

//============= INSTRUCTOR=================
const instructor = async (req, res) => {
  const { email, password } = req.body;
  if (!email || !password) {
    return res.json({ success: false, message: 'Missing details' });
  }

  try {
    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res.json({ success: false, message: "User already exists" });
    }

    const hashedPassword = await bcrypt.hash(password, 10);
    const user = new User({ email, password: hashedPassword });
    await user.save();

    const token = jwt.sign({ id: user._id }, jwtSecret, { expiresIn: '7d' });

    res.cookie('token', token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: process.env.NODE_ENV === 'production' ? 'none' : 'lax',
      maxAge: 7 * 24 * 60 * 60 * 1000,
    });

    await transporter.sendMail({
      from: process.env.SENDER_EMAIL,
      to: email,
      subject: 'Welcome to Vaish Stack',
      text: `Welcome to Vaish Stack website. Your account has been created with email id: ${email}`
    });

    return res.json({ success: true, message: 'User registered successfully' });
  } catch (error) {
    return res.json({ success: false, message: error.message });
  }
};



// ================== LOGIN ==================
const login = async (req, res) => {
  const { email, password } = req.body;
  if (!email || !password) {
    return res.status(400).json({ success: false, message: 'Missing credentials' });
  }

  try {
    const user = await User.findOne({ email });
    if (!user) return res.status(401).json({ success: false, message: 'Invalid email' });

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) return res.status(401).json({ success: false, message: 'Invalid password' });

    const token = jwt.sign({ id: user._id }, jwtSecret, { expiresIn: '7d' });

    res.cookie('token', token, {
      httpOnly: true,
      secure: false,
      sameSite: 'lax',
      maxAge: 7 * 24 * 60 * 60 * 1000,
    });

    return res.status(200).json({ success: true, message: 'Login successful' });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

// ================== LOGOUT ==================
const logout = async (req, res) => {
  try {
    res.clearCookie('token', {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: process.env.NODE_ENV === 'production' ? 'none' : 'strict',
    });

    return res.json({ success: true, message: 'Logout successful' });
  } catch (error) {
    return res.json({ success: false, message: error.message });
  }
};

// ================== SEND VERIFY OTP ==================
const verifyOtp = async (req, res) => {
  try {
    const userId = req.user.id;   // ✅ from middleware
    const user = await User.findById(userId);

    if (!user) {
      return res.json({ success: false, message: "User not found" });
    }

    if (user.isAccountVerified) {
      return res.json({ success: false, message: "Account already verified" });
    }

    const otp = String(Math.floor(100000 + Math.random() * 900000)); // always string
    user.verifyOtp = otp;
    user.verifyOtpExpireAt = Date.now() + 24 * 60 * 60 * 1000; // 24 hrs
    await user.save();

    console.log("Generated OTP:", otp); // Debug log

    await transporter.sendMail({
      from: process.env.SENDER_EMAIL,
      to: user.email,
      subject: 'Account verification OTP',
      text: `Your OTP is ${otp}. Verify your account using this OTP`
    });

    res.json({ success: true, message: 'Verification OTP sent on email' });
  } catch (error) {
    res.json({ success: false, message: error.message });
  }
};

// ================== VERIFY EMAIL ==================
const verifyEmail = async (req, res) => {
  const { otp } = req.body;   // only OTP comes from body
  const userId = req.user.id; // from middleware

  if (!otp) {
    return res.json({ success: false, message: 'Missing OTP' });
  }

  try {
    const user = await User.findById(userId);
    if (!user) return res.json({ success: false, message: 'User not found' });

    console.log("Stored OTP:", user.verifyOtp);   
    console.log("Received OTP:", otp);            

    if (!user.verifyOtp || user.verifyOtp !== String(otp)) {
      return res.json({ success: false, message: 'Invalid OTP' });
    }

    if (user.verifyOtpExpireAt < Date.now()) {
      return res.json({ success: false, message: 'OTP expired' });
    }

    user.isAccountVerified = true;
    user.verifyOtp = '';
    user.verifyOtpExpireAt = 0;
    await user.save();

    return res.json({ success: true, message: 'Email verified successfully' });
  } catch (error) {
    res.json({ success: false, message: error.message });
  }
};

// ================== IS AUTHENTICATED CHECK ==================
const isAutheticated = async (req, res) => {
  try {
    return res.json({ success: true });
  } catch (error) {
    res.json({ success: false, message: error.message });
  }
};



// ==================DASHBOAD=================
const dashboad = async (req,res) => {
  try {
        return res.json({success:true});
  } catch(error){
     res.json({ success: false, message: error.message });
  }

}


// ========VIDEOS====================
//const Video = require('../routes/models/Video'); 
const videos = async (req, res) => {
  try {
    const allVideos = await Video.find();  // fetch from MongoDB
    res.render("videos", { videos: allVideos });  // pass videos array to EJS
  } catch (err) {
    console.error(err);
    res.status(500).send("Server Error");
  }
};

//=========== IOT VIDEOS =============
const iot = async (req, res) => {
  try {
    const allVideos = await Video.find();  // fetch from MongoDB
    res.render("iot", { iot: allVideos });  // pass videos array to EJS
  } catch (err) {
    console.error(err);
    res.status(500).send("Server Error");
  }
};


module.exports = { login, logout, register, verifyOtp, verifyEmail, isAutheticated, dashboad, videos , iot, instructor };