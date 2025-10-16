require('dotenv').config();
const nodemailer = require('nodemailer');

const transporter = nodemailer.createTransport({
  service: 'gmail',
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS,
  }
});

const mailOptions = {
  from: process.env.SENDER_EMAIL,
  to: process.env.EMAIL_USER, // send to myself for testing
  subject: 'Test Email from Vaishnavi Parulekar',
  text: 'Welcome to Meritorium your account has been created on this email id'
};

transporter.sendMail(mailOptions, (error, info) => {
  if (error) {
    return console.log('Error:', error.message);
  }
  console.log('Email sent:', info.response);
});


module.exports = transporter;