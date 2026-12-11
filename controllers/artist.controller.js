import { getProfile } from "../services/artist.service.js";
import { listPendingArtists } from "../services/artist.service.js";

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

export const listPending = async (req, res) => {
  try {
    const { page, search } = res.locals.query;
    const data = await listPendingArtists({ page, search });
    return res.status(200).json({ success: true, data });
  } catch (err) {
    return res
      .status(500)
      .json({ success: false, message: "Internal server error" });
  }
};
