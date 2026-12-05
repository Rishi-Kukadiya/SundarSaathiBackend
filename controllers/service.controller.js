import { getActiveServices } from "../services/service.service.js";

export const getServices = async (req, res) => {
  try {
    const data = await getActiveServices();
    return res.status(200).json({ success: true, data });
  } catch (err) {
    return res
      .status(500)
      .json({ success: false, message: "Internal server error" });
  }
};