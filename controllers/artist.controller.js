import { getProfile } from "../services/artist.service.js";
import {
  listPendingArtists,
  listManagedArtists,
  reactivateArtist,
} from "../services/artist.service.js";
import { handle } from "../utils/responseHandler.js";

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

export const listManaged = async (req, res) => {
  try {
    const data = await listManagedArtists(res.locals.query);
    return res.status(200).json({ success: true, data });
  } catch (err) {
    return handle(res, err);
  }
};


export const reactivate = async (req, res) => {
  try {
    const data = await reactivateArtist({
      artistId: req.params.artistId,
    });
    return res
      .status(200)
      .json({ success: true, message: "Artist reactivated", data });
  } catch (err) {
    return handle(res, err);
  }
};
