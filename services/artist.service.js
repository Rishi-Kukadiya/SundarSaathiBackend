import artist from "../models/artist.model.js";
import { revokeAllSessions } from "./auth/token.service.js";


export const fail = (status, message) => Object.assign(new Error(message), { status });

export const getProfile = async (artistId) => {
  const Artist = await artist
    .findById(artistId)
    .select(
      "name email phone service_ids city_id area_id profile_status created_at",
    )
    .populate("service_ids", "name slug")
    .populate("city_id", "name state")
    .populate("area_id", "name pincodes")
    .lean();

  if (!Artist) throw fail(404, "Artist not found");
  return Artist;
};

export const suspendArtist = async (artistId) => {
  const Artist = await artist.findById(artistId).select("profile_status");
  if (!Artist) throw fail(404, "Artist not found");

  if (Artist.profile_status !== "suspended") {
    Artist.profile_status = "suspended";
    await Artist.save();
  }

  await revokeAllSessions(artistId);
  return { _id: Artist._id, profile_status: "suspended" };
};
