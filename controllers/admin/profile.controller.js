import { getProfile as getAdminProfile } from "../../services/admin/profile.service.js";

const handle = (res, err) => {
  res.status(err.status || 500).json({
    success: false,
    message: err.status ? err.message : "Internal server error",
  })};

export const me = async (req, res) => {
  try {
    const data = await getAdminProfile(req.adminId);
    return res.status(200).json({ success: true, data });
  } catch (err) {
    return handle(res, err);
  }
};
