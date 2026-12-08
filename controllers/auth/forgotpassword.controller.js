import {
  requestPasswordReset,
  resetPassword,
} from "../../services/auth/forgotpassword.service.js";
import { clearAuthCookies } from "./login.controller.js";

// export const forgotPassword = (req, res) => {
//   res.status(200).json({
//     success: true,
//     message: "If this email is registered, a code has been sent",
//   });

//   try {
//     requestPasswordReset({ email: req.body.email, ip: req.ip });
//   } catch (err) {
//     console.error("Forgot-password failed:", err.message);
//   }
// };

export const forgotPassword = (req, res) => {
  res.status(200).json({
    success: true,
    message: "If this email is registered, a code has been sent",
  });

  requestPasswordReset({ email: req.body.email, ip: req.ip }).catch((err) =>
    console.error("Forgot-password failed:", err.message),
  ); 
};

export const resetpassword = async (req, res) => {
  try {
    await resetPassword({
      email: req.body.email,
      otp: req.body.otp,
      newPassword: req.body.password,
    });

    clearAuthCookies(res);

    return res.status(200).json({
      success: true,
      message: "Password updated. Please log in with your new password",
    });
  } catch (err) {
    return res.status(err.status || 500).json({
      success: false,
      message: err.status ? err.message : "Internal server error",
    });
  }
};
