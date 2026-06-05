const crypto = require("crypto");
const bcrypt = require("bcryptjs");
const btoa = require("btoa");
const User = require("../models/user_modal");
const PasswordResetOtp = require("../models/password_reset_otp_modal");

const OTP_EXPIRY_MINUTES = 30;

const generateOtp = () => {
  return Math.floor(100000 + Math.random() * 900000).toString();
};

const generateResetToken = () => {
  return crypto.randomBytes(32).toString("hex");
};

const sendOtp = async (req, res) => {
  try {
    const { email } = req.body;

    if (!email) {
      return res.status(400).json({
        success: false,
        message: "Email is required",
      });
    }

    const user = await User.where({ email }).fetch({ require: false });

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "No account found with this email address",
      });
    }

    const otp = generateOtp();
    const otpExpiresAt = new Date(Date.now() + OTP_EXPIRY_MINUTES * 60 * 1000);

    await PasswordResetOtp.where({ email, is_used: false }).save(
      { is_used: true },
      { patch: true }
    );

    await new PasswordResetOtp({
      user_id: user.get("id"),
      email,
      otp,
      otp_expires_at: otpExpiresAt,
      reset_token: null,
      reset_token_expires_at: null,
      is_used: false,
    }).save();

    // TODO: Send OTP to user email using your mail service (Nodemailer, SendGrid, etc.)
    console.log(`[Forgot Password] OTP for ${email}: ${otp}`);

    return res.status(200).json({
      success: true,
      message: "OTP sent to your email address",
    });
  } catch (error) {
    console.error("Error sending OTP:", error);
    return res.status(500).json({ success: false, message: "Server Error" });
  }
};

const verifyOtp = async (req, res) => {
  try {
    const { email, otp } = req.body;

    if (!email || !otp) {
      return res.status(400).json({
        success: false,
        message: "Email and OTP are required",
      });
    }

    const record = await PasswordResetOtp.where({
      email,
      is_used: false,
    })
      .orderBy("created_at", "DESC")
      .fetch({ require: false });

    if (!record) {
      return res.status(400).json({
        success: false,
        message: "OTP expired or not found. Please request a new OTP",
      });
    }

    if (new Date() > new Date(record.get("otp_expires_at"))) {
      await record.save({ is_used: true }, { patch: true });
      return res.status(400).json({
        success: false,
        message: "OTP has expired. Please request a new OTP",
      });
    }

    if (record.get("otp") !== otp) {
      return res.status(400).json({
        success: false,
        message: "Invalid OTP. Please try again",
      });
    }

    const resetToken = generateResetToken();
    const resetTokenExpiresAt = new Date(Date.now() + OTP_EXPIRY_MINUTES * 60 * 1000);

    await record.save(
      {
        reset_token: resetToken,
        reset_token_expires_at: resetTokenExpiresAt,
        updated_at: new Date(),
      },
      { patch: true }
    );

    return res.status(200).json({
      success: true,
      message: "OTP verified successfully",
      resetToken,
    });
  } catch (error) {
    console.error("Error verifying OTP:", error);
    return res.status(500).json({ success: false, message: "Server Error" });
  }
};

const resetPassword = async (req, res) => {
  try {
    const { email, resetToken, password } = req.body;

    if (!email || !resetToken || !password) {
      return res.status(400).json({
        success: false,
        message: "Email, reset token, and password are required",
      });
    }

    if (password.length < 6) {
      return res.status(400).json({
        success: false,
        message: "Password must be at least 6 characters",
      });
    }

    const record = await PasswordResetOtp.where({
      email,
      reset_token: resetToken,
      is_used: false,
    })
      .orderBy("created_at", "DESC")
      .fetch({ require: false });

    if (!record) {
      return res.status(400).json({
        success: false,
        message: "Invalid or expired reset session. Please start again",
      });
    }

    if (new Date() > new Date(record.get("reset_token_expires_at"))) {
      await record.save({ is_used: true }, { patch: true });
      return res.status(400).json({
        success: false,
        message: "Reset session has expired. Please start again",
      });
    }

    const user = await User.where({ email }).fetch({ require: false });

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }

    const passwordHash = await bcrypt.hash(password, 10);
    const passwordBase64 = btoa(password);

    await user.save({
      password: passwordHash,
      password_base64: passwordBase64,
    });

    await record.save({ is_used: true, updated_at: new Date() }, { patch: true });

    return res.status(200).json({
      success: true,
      message: "Password reset successfully. You can now sign in with your new password",
    });
  } catch (error) {
    console.error("Error resetting password:", error);
    return res.status(500).json({ success: false, message: "Server Error" });
  }
};

module.exports = {
  sendOtp,
  verifyOtp,
  resetPassword,
};
