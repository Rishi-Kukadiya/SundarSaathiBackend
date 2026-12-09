import { suspendArtist } from "../../services/artist.service.js";

export const suspendArtists = async (req, res) => {
  try {
    const data = await suspendArtist(req.params.artistId);
    return res.status(200).json({
      success: true,
      message: "Artist suspended and all sessions removed",
      data,
    });
  } catch (err) {
    return res.status(err.status || 500).json({
      success: false,
      message: err.status ? err.message : "Internal server error",
    });
  }
};


