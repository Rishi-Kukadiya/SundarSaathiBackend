import crypto from "crypto";
import { redis } from "../../configs/redis.config.js";
import artist from "../../models/artist.model.js";
import { fail } from "../../utils/httpErrors.js";
import * as otp from "../otp.service.js";
import {
  sendOtpEmail,
  sendArtistApprovedEmail,
  sendArtistWarningEmail,
  sendArtistRemovedEmail,
} from "../../utils/smpt.delivery.js";

const MAX_ATTEMPTS = 3;
const GAP_MS = 24 * 60 * 60 * 1000;
export const EMAIL_PURPOSE = "artist_email_verify";
export const LOCK_SECONDS = Number(
  process.env.ADMIN_ARTIST_VERIFICATION_LOCK_SECOND,
);
export const claimKey = (artistId) => `claim:artist:${artistId}`;

// delete the lock only if the caller's token matches
redis.defineCommand("releaseClaim", {
  numberOfKeys: 1,
  lua: `if redis.call('GET', KEYS[1]) == ARGV[1] then return redis.call('DEL', KEYS[1]) else return 0 end`,
});

const loadArtist = (artistId) =>
  artist
    .findOne({ _id: artistId, profile_status: "pending" })
    .select(
      "name email phone service_ids city_id area_id profile_status email_verified phone_verified call_attempts last_call_attempt_at created_at",
    )
    .populate("service_ids", "name slug")
    .populate("city_id", "name state")
    .populate("area_id", "name pincodes")
    .lean();

export const startSession = async (artistId, existingToken) => {
  const key = claimKey(artistId);

  // resume: a reload of the same tab sends its saved token, so it gets back in without a new lock
  if (existingToken) {
    const stored = await redis.get(key);
    if (stored && stored === existingToken) {
      const Artist = await loadArtist(artistId);
      if (!Artist) {
        await redis.del(key);
        throw fail(404, "Pending artist not found");
      }
      return {
        token: existingToken,
        expiresInSeconds: await redis.ttl(key),
        Artist,
      };
    }
  }

  // new session: only one caller can create the lock
  const token = crypto.randomBytes(24).toString("hex");
  const created = await redis.set(key, token, "EX", LOCK_SECONDS, "NX");
  if (!created) throw fail(409, "This artist is already in a session");

  const Artist = await loadArtist(artistId);
  if (!Artist) {
    await redis.del(key); // unknown id, or not pending: don't leave a lock behind
    throw fail(404, "Pending artist not found");
  }

  return { token, expiresInSeconds: LOCK_SECONDS, Artist };
};

export const endSession = async (artistId, token) => {
  if (!token) return;
  await redis.releaseClaim(claimKey(artistId), token);
};

// for the action endpoints (verified, delete, suspend, no-answer) to call when they finish
export const releaseSession = (artistId) => redis.del(claimKey(artistId));

export const sendEmailOtp = async ({ artistId, ip }) => {
  const Artist = await artist
    .findOne({ _id: artistId, profile_status: "pending" })
    .select("email email_verified");

  if (!Artist) throw fail(404, "Pending artist not found");
  if (Artist.email_verified === true)
    throw fail(409, "Email is already verified");

  const subject = `artist:${Artist._id}`;

  // throws 429 on cooldown or hourly limits: the caller is a logged-in admin, so the message can be shown
  const issued = await otp.issue({ purpose: EMAIL_PURPOSE, subject, ip });

  try {
    await sendOtpEmail({
      to: Artist.email,
      code: issued.code,
      purpose: EMAIL_PURPOSE,
      expiresInSeconds: issued.expiresInSeconds,
    });
  } catch (err) {
    await otp.invalidate({ purpose: EMAIL_PURPOSE, subject });
    console.error("Email verification send failed:", err.message);
    throw fail(502, "Could not send the email. Please try again");
  }

  return { expiresInSeconds: issued.expiresInSeconds };
};

export const verifyEmailOtp = async ({ artistId, code }) => {
  const Artist = await artist
    .findOne({ _id: artistId, profile_status: "pending" })
    .select("email_verified phone_verified");

  if (!Artist) throw fail(404, "Pending artist not found");
  if (Artist.email_verified === true)
    throw fail(409, "Email is already verified");

  // throws the generic 400 "Invalid or expired code" on a wrong, expired or used code
  await otp.verify({
    purpose: EMAIL_PURPOSE,
    subject: `artist:${Artist._id}`,
    code,
  });

  // conditional update: only if the artist is still pending (another action may have changed it)
  const result = await artist.updateOne(
    { _id: artistId, profile_status: "pending" },
    { $set: { email_verified: true } },
  );
  if (result.matchedCount === 0) throw fail(409, "Artist is no longer pending");

  return {
    email_verified: true,
    phone_verified: Artist.phone_verified === true,
  };
};

export const markPhoneVerified = async ({ artistId }) => {
  const Artist = await artist.findOneAndUpdate(
    { _id: artistId, profile_status: "pending" },
    { $set: { phone_verified: true } },
    { returnDocument: "after", select: "email_verified phone_verified" },
  );

  if (!Artist) throw fail(404, "Pending artist not found");

  return {
    email_verified: Artist.email_verified === true,
    phone_verified: Artist.phone_verified === true,
  };
};

export const approveArtist = async ({ artistId }) => {
  // one atomic step: still pending AND both flags true
  const Artist = await artist.findOneAndUpdate(
    {
      _id: artistId,
      profile_status: "pending",
      email_verified: true,
      phone_verified: true,
    },
    { $set: { profile_status: "active", verified_at: new Date() } },
    { returnDocument: "after", select: "name email profile_status" },
  );

  if (!Artist) {
    // work out why, so the admin gets a useful message
    const current = await artist
      .findById(artistId)
      .select("profile_status email_verified phone_verified");
    if (!current) throw fail(404, "Artist not found");
    if (current.profile_status !== "pending")
      throw fail(409, "Artist is no longer pending");

    const missing = [];
    if (current.email_verified !== true) missing.push("email");
    if (current.phone_verified !== true) missing.push("phone");
    throw fail(
      409,
      `Cannot approve yet. Not verified: ${missing.join(" and ")}`,
    );
  }

  await releaseSession(artistId); // the work on this artist is finished

  // background: a failed email must never undo the approval
  sendArtistApprovedEmail({ to: Artist.email, name: Artist.name }).catch(
    (err) => console.error("Approval email failed:", err.message),
  );

  return { _id: Artist._id, profile_status: "active" };
};

export const recordNoAnswer = async ({ artistId }) => {
  const current = await artist
    .findOne({
      _id: artistId,
      profile_status: "pending",
    })
    .select("call_attempts last_call_attempt_at");
  if (!current) throw fail(404, "Pending artist not found");

  const attempts = current.call_attempts || 0;
  const now = Date.now();

  // the 24-hour gap applies between attempts, not before the first one
  if (current.last_call_attempt_at) {
    const waitMs = current.last_call_attempt_at.getTime() + GAP_MS - now;
    if (waitMs > 0) {
      const hours = Math.ceil(waitMs / (60 * 60 * 1000));
      throw fail(409, `Next attempt is allowed in about ${hours} hour(s)`);
    }
  }

  const unchanged = {
    _id: artistId,
    profile_status: "pending",
    $and: [
      { call_attempts: attempts === 0 ? { $in: [0, null] } : attempts },
      {
        $or: [
          { last_call_attempt_at: null }, // also matches a missing field
          { last_call_attempt_at: { $lte: new Date(now - GAP_MS) } },
        ],
      },
    ],
  };

  // third attempt: delete in one atomic step, and keep the document for the notice email
  if (attempts + 1 >= MAX_ATTEMPTS) {
    const removed = await artist
      .findOneAndDelete(unchanged)
      .select("name email");
    if (!removed)
      throw fail(409, "Artist changed in the meantime. Please reload");

    await releaseSession(artistId);

    sendArtistRemovedEmail({ to: removed.email, name: removed.name }).catch(
      (err) => console.error("Removal email failed:", err.message),
    );

    return { deleted: true, call_attempts: MAX_ATTEMPTS };
  }

  const updated = await artist.findOneAndUpdate(
    unchanged,
    {
      $inc: { call_attempts: 1 },
      $set: { last_call_attempt_at: new Date(now) },
    },
    { returnDocument: "after", select: "name email call_attempts" },
  );
  if (!updated)
    throw fail(409, "Artist changed in the meantime. Please reload");

  await releaseSession(artistId); // the artist returns to the list for tomorrow

  // the warning goes out on the second miss only
  if (updated.call_attempts === 2) {
    sendArtistWarningEmail({ to: updated.email, name: updated.name }).catch(
      (err) => console.error("Warning email failed:", err.message),
    );
  }

  return { deleted: false, call_attempts: updated.call_attempts };
};

export const deleteArtist = async ({ artistId }) => {
  const removed = await artist
    .findOneAndDelete({
      _id: artistId,
      profile_status: "pending",
    })
    .select("_id");

  if (!removed) {
    const exists = await artist.exists({ _id: artistId });
    if (!exists) throw fail(404, "Artist not found");
    throw fail(409, "Only pending artists can be deleted");
  }

  await releaseSession(artistId);
  await otp.invalidate({
    purpose: EMAIL_PURPOSE,
    subject: `artist:${artistId}`,
  });

  return { _id: removed._id, deleted: true };
};
