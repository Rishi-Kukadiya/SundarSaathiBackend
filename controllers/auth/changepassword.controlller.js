import { changePassword } from "../../services/auth/changepassword.service.js";
import { clearAuthCookies } from "./login.controller.js";

export const changepassword = async (req, res) => {
  try {
    await changePassword({
      artistId: req.artistId,
      currentPassword: req.body.current_password,
      newPassword: req.body.new_password,
    });

    clearAuthCookies(res);

    return res.status(200).json({
      success: true,
      message: "Password changed. Please log in again",
    });
  } catch (err) {
    return res.status(err.status || 500).json({
      success: false,
      message: err.status ? err.message : "Internal server error",
    });
  }
};
