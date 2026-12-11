import artist from "../models/artist.model.js";
import { revokeAllSessions } from "./auth/token.service.js";
import { EMAIL_PURPOSE } from "./admin/verfiyartist.service.js";
import { releaseSession } from "./admin/verfiyartist.service.js";
import { invalidate } from "./otp.service.js";
import { redis } from "../configs/redis.config.js";
import { claimKey } from "./admin/verfiyartist.service.js";

const PAGE_SIZE = 20;
const escapeRegex = (text) => text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
export const fail = (status, message) =>
  Object.assign(new Error(message), { status });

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
  await releaseSession(artistId);
  await invalidate({
    purpose: EMAIL_PURPOSE,
    subject: `artist:${artistId}`,
  });
  return { _id: Artist._id, profile_status: "suspended" };
};

export const listPendingArtists = async ({ page, search }) => {
  const filter = { profile_status: "pending" };

  if (search) {
    const safe = escapeRegex(search);
    filter.$or = [
      { name: { $regex: safe, $options: "i" } }, // anywhere in the name
      { email: { $regex: `^${safe.toLowerCase()}` } }, // start of the email (stored lowercase)
      { phone: { $regex: `^${safe}` } }, // start of the phone number
    ];
  }

  const [Artists, total] = await Promise.all([
    artist
      .find(filter)
      .select(
        "name service_ids city_id area_id call_attempts last_call_attempt_at created_at",
      )
      .populate("service_ids", "name")
      .populate("city_id", "name")
      .populate("area_id", "name")
      .sort({ created_at: 1, _id: 1 }) // oldest registration first, stable order between pages
      .skip((page - 1) * PAGE_SIZE)
      .limit(PAGE_SIZE)
      .lean(),
    artist.countDocuments(filter),
  ]);

  // which of these 20 artists are in a session: one Redis call for the whole page
  const locks = Artists.length
    ? await redis.mget(Artists.map((a) => claimKey(a._id)))
    : [];

  const items = Artists.map((a, i) => ({
    _id: a._id,
    name: a.name,
    city: a.city_id?.name || null,
    area: a.area_id?.name || null,
    services: (a.service_ids || []).map((s) => s.name),
    registered_at: a.created_at,
    call_attempts: a.call_attempts || 0,
    last_call_attempt_at: a.last_call_attempt_at || null,
    in_session: locks[i] !== null, // only a yes or no, never the token
  }));

  return {
    items,
    page,
    pageSize: PAGE_SIZE,
    total,
    totalPages: Math.ceil(total / PAGE_SIZE),
  };
};
