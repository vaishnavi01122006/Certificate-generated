require('dotenv').config(); 
const express = require('express');
const expressLayout = require('express-ejs-layouts');
const path = require('path');
const cors = require('cors');
const cookieParser = require('cookie-parser');
const connectDB = require('./server/routes/config/db');

// MongoDB connection
connectDB();

const app = express();
const PORT = process.env.PORT || 5001;

// Middlewares
app.use(express.static('public'));
app.use(express.urlencoded({ extended: true }));
app.use(express.json());
app.use(cookieParser());

// CORS for frontend (Postman / React frontend)
app.use(cors({
  origin: 'http://localhost:3000',
  credentials: true
}));

// View engine setup (optional for APIs, useful if UI exists)
app.use(expressLayout);
app.set('views', path.join(__dirname, 'views'));
app.set('layout', 'layouts/main');
app.set('view engine', 'ejs');

app.use(express.static(path.join(__dirname, "public")));

// ================= PAGES =================
app.get("/register", (req, res) => {
  res.render("register", { title:"Learner Registration" }); 
});


app.get("/instructor", (req, res) => {
  res.render("instructor", {title:"Instructor Registration"});
});


app.get("/otp", (req, res) => {
  res.render("otp", { title:"Verify OTP" }); 
});

app.get("/verify-account", (req, res) => {
  res.send("Account verified successfully "); 
});

// ================= ROUTES =================
app.use('/', require('./server/routes/main'));
app.use('/api/auth', require('./server/routes/auth'));
app.use('/api/videos', require('./server/routes/videoRoutes'));  

// Debug logs for environment vars (REMOVE in production)
console.log('Loaded ENV:', {
  EMAIL_USER: process.env.EMAIL_USER,
  SENDER_EMAIL: process.env.SENDER_EMAIL,
  DB: process.env.MONGODB_URI ? 'Loaded ✅' : 'Missing ❌',
});


app.get("/videos", (req, res) => {
  res.render("video", { videos });
});

// Health check
app.get('/ping', (req, res) => {
  res.send('Server is running 🚀');
});

// Error handler
app.use((err, req, res, next) => {
  console.error('Unhandled Error:', err);
  res.status(500).json({ error: 'Internal Server Error' });
});

// Start server
app.listen(PORT, () => {
  console.log(`✅ Server started at http://localhost:${PORT}`);
});
