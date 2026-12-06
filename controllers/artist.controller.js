import { getProfile } from "../services/artist.service.js";



export const me = async (req, res) => {
  try {
    const artist = await getProfile(req.artistId);
    return res.status(200).json({ success: true, data: artist });
  } catch (err) {
    return res.status(err.status || 500).json({
      success: false,
      message: err.status ? err.message : "Internal server error",
    });
  }
};
