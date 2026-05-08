const User = require('../models/User');
const Staff = require('../models/Staff');
const jwt = require('jsonwebtoken');
const { sendOTPEmail } = require('../services/emailService');
const bcrypt = require('bcryptjs');

// Generate Token
const generateToken = (id) => {
    return jwt.sign({ id }, process.env.JWT_SECRET, {
        expiresIn: process.env.JWT_EXPIRE
    });
};

// @desc    Register user (Step 1: Initiate)
// @route   POST /api/auth/register
// @access  Public
exports.register = async (req, res) => {
    try {
        const { name, email, password, role } = req.body;

        // Check if user exists
        let user = await User.findOne({ email });
        
        if (user && user.isVerified) {
            return res.status(400).json({ message: 'User already exists' });
        }

        // Generate 6-digit OTP
        const otp = Math.floor(100000 + Math.random() * 900000).toString();
        const otpExpires = new Date(Date.now() + 10 * 60 * 1000); // 10 minutes

        if (user) {
            // Update existing unverified user
            user.name = name;
            user.password = password; // Will be hashed by pre-save hook
            user.role = role || 'staff';
            user.otp = otp;
            user.otpExpires = otpExpires;
            await user.save();
        } else {
            // Create new unverified user
            user = await User.create({
                name,
                email,
                password,
                role: role || 'staff',
                otp,
                otpExpires,
                isVerified: false
            });
        }

        // Send OTP via email
        try {
            await sendOTPEmail(email, otp);
            res.status(200).json({ 
                message: 'OTP sent to email',
                email: user.email 
            });
        } catch (mailError) {
            console.error('Mail Error:', mailError);
            res.status(500).json({ message: 'Error sending verification email' });
        }

    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Verify OTP (Step 2: Complete Signup)
// @route   POST /api/auth/verify-otp
// @access  Public
exports.verifyOTP = async (req, res) => {
    try {
        const { email, otp } = req.body;

        const user = await User.findOne({ email });

        if (!user) {
            return res.status(404).json({ message: 'User not found' });
        }

        if (user.isVerified) {
            return res.status(400).json({ message: 'User already verified' });
        }

        // Check if OTP matches and is not expired
        if (user.otp !== otp || user.otpExpires < Date.now()) {
            return res.status(400).json({ message: 'Invalid or expired OTP' });
        }

        // Mark as verified
        user.isVerified = true;
        user.otp = undefined;
        user.otpExpires = undefined;
        await user.save();

        res.json({
            _id: user._id,
            name: user.name,
            email: user.email,
            role: user.role,
            token: generateToken(user._id)
        });

    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Authenticate user & get token
// @route   POST /api/auth/login
// @access  Public
exports.login = async (req, res) => {
    try {
        const { email, password } = req.body;

        // Find user by email
        const user = await User.findOne({ email });

        if (!user) {
            return res.status(401).json({ message: 'Invalid email or password' });
        }

        if (!user.isVerified) {
            return res.status(403).json({ message: 'Please verify your email address first' });
        }

        if (await user.comparePassword(password)) {
            res.json({
                _id: user._id,
                name: user.name,
                email: user.email,
                role: user.role,
                token: generateToken(user._id)
            });
        } else {
            res.status(401).json({ message: 'Invalid email or password' });
        }
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Forgot Password (Initiate)
// @route   POST /api/auth/forgot-password
// @access  Public
exports.forgotPassword = async (req, res) => {
    try {
        const { email } = req.body;
        const user = await User.findOne({ email });

        if (!user) {
            // Keep it generic for security
            return res.status(200).json({ message: 'If that email is registered, a reset code has been sent.' });
        }

        // Generate 6-digit Reset OTP
        const otp = Math.floor(100000 + Math.random() * 900000).toString();
        const otpExpires = new Date(Date.now() + 10 * 60 * 1000); // 10 minutes

        user.resetOtp = otp;
        user.resetOtpExpires = otpExpires;
        await user.save();

        // Send reset OTP via email
        try {
            await sendOTPEmail(email, otp); // Reusing sendOTPEmail for simplicity
            res.status(200).json({ message: 'Reset code sent to email' });
        } catch (mailError) {
            console.error('Mail Error:', mailError);
            res.status(500).json({ message: 'Error sending reset email' });
        }
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Reset Password (Complete)
// @route   POST /api/auth/reset-password
// @access  Public
exports.resetPassword = async (req, res) => {
    try {
        const { email, otp, newPassword } = req.body;

        const user = await User.findOne({ email });

        if (!user) {
            return res.status(404).json({ message: 'User not found' });
        }

        // Check if reset OTP matches and is not expired
        if (!user.resetOtp || user.resetOtp !== otp || user.resetOtpExpires < Date.now()) {
            return res.status(400).json({ message: 'Invalid or expired reset code' });
        }

        // Update password (will be hashed by pre-save hook)
        user.password = newPassword;
        user.resetOtp = undefined;
        user.resetOtpExpires = undefined;
        await user.save();

        res.json({ message: 'Password reset successful. Please login with your new password.' });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Change Password (Logged in)
// @route   POST /api/auth/change-password
// @access  Private
exports.changePassword = async (req, res) => {
    try {
        const { email, currentPassword, newPassword } = req.body;
        
        // Use user from middleware or email (safer to use req.user if available)
        const user = await User.findById(req.user._id);

        if (!user) {
            return res.status(404).json({ message: 'User not found' });
        }

        // Verify current password
        const isMatch = await user.comparePassword(currentPassword);
        if (!isMatch) {
            return res.status(400).json({ message: 'Incorrect current password' });
        }

        // Update to new password
        user.password = newPassword;
        await user.save();

        res.json({ message: 'Password updated successfully' });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Update user profile (with global sync)
// @route   PUT /api/auth/profile
// @access  Private
exports.updateProfile = async (req, res) => {
    try {
        const { name, email } = req.body;
        const user = await User.findById(req.user._id);

        if (!user) {
            return res.status(404).json({ message: 'User not found' });
        }

        const originalEmail = user.email;

        // 1. Update User record
        user.name = name || user.name;
        user.email = email || user.email;
        const updatedUser = await user.save();

        // 2. Sync with Staff Directory (humblx database - shared with Main Admin)
        const staffMember = await Staff.findOne({ email: originalEmail });
        if (staffMember) {
            staffMember.name = name || staffMember.name;
            staffMember.email = email || staffMember.email;
            await staffMember.save();
        }

        res.json({
            _id: updatedUser._id,
            name: updatedUser.name,
            email: updatedUser.email,
            role: updatedUser.role,
            token: generateToken(updatedUser._id)
        });

    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Get user profile
// @route   GET /api/auth/profile
// @access  Private
exports.getProfile = async (req, res) => {
    try {
        const user = await User.findById(req.user._id);

        if (user) {
            res.json({
                _id: user._id,
                name: user.name,
                email: user.email,
                role: user.role
            });
        } else {
            res.status(404).json({ message: 'User not found' });
        }
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

