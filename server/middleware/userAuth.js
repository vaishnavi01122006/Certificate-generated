require('dotenv').config();
const jwt = require('jsonwebtoken');

const userAuth = async (req, res, next) => {
  const { token } = req.cookies;
  if (!token) {
    return res.status(401).json({ success: false, message: "No token found" });
  }

  try {
    const tokendecode = jwt.verify(token, process.env.JWT_SECRET);
    req.user = { id: tokendecode.id };   
    next();
  } catch (error) {
    return res.status(401).json({ success: false, message: "Invalid or expired token" });
  }
};

module.exports = userAuth;
