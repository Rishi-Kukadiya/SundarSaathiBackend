import {
  getActiveAreasByCity,
  getActiveCities,
} from "../services/location.service.js";

const getCities = async (req, res) => {
  try {
    const data = await getActiveCities();
    return res.status(200).json({ success: true, data });
  } catch (err) {
    return res
      .status(500)
      .json({ success: false, message: "Internal server error" });
  }
};

const getAreasByCity = async (req, res) => {
  try {
    const data = await getActiveAreasByCity(req.params.cityId);
    return res.status(200).json({ success: true, data });
  } catch (err) {
    return res.status(err.status || 500).json({
      success: false,
      message: err.status ? err.message : "Internal server error",
    });
  }
};

export { getCities, getAreasByCity };
