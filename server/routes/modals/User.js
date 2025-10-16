const mongoose = require('mongoose'); // for database
const Schema = mongoose.Schema; 

const UserSchema = new Schema({
    
    email: {
        type: String,
        required: true,
        unique:true
    },
    password: {
        type: String,
        required: true,
        unique:true
    },
    verifyOtp: {
        type: String,
        default: ' '
    },
     verifyOtpExpireAt: {
        type: String,
        default: 0
    },
        isAccountVerified: {
        type: Boolean,
        default: false
    },
     resetOtp: {
       type: String,
        default: ' '
    },
    resetOtpExpireAt:{
        type:Number,
        dafault: 0
    }
});

module.exports = mongoose.model('User', UserSchema);
