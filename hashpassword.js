const bcrypt = require('bcryptjs');

const hashPassword = async (password) => {
  try {
    const salt = await bcrypt.genSalt(10); // Generate salt (default 10 rounds)
    const hashedPassword = await bcrypt.hash(password, salt);
    console.log('Original Password:', password);
    console.log('Hashed Password:', hashedPassword);
  } catch (err) {
    console.error('Error hashing password:', err);
  }
};



// Example usage
const plainPassword = 'zvodkwtofoihmwmi';
hashPassword(plainPassword);