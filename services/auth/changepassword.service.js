import bcrypt from "bcrypt";
import { redis } from "../../configs/redis.config.js";
import * as tokenService from "./token.service.js";
import { sendPasswordChangedEmail } from "../../utils/smpt.delivery.js";
import artist from "../../models/artist.model.js";

const fail = (status, message) => Object.assign(new Error(message), { status });

export const changePassword = async ({
  artistId,
  currentPassword,
  newPassword,
}) => {
  const limitKey = `rl:chpw:artist:${artistId}`;

  const attempts = Number(await redis.get(limitKey));
  if (attempts >= Number(process.env.OTP_MAX_ATTEMPTS))
    throw fail(429, "Too many failed attempts. Please try again later");

  const Artist = await artist
    .findById(artistId)
    .select("+password email profile_status");
  if (!Artist || Artist.profile_status !== "active")
    throw fail(401, "Unauthorized");

  const ok = await bcrypt.compare(currentPassword, Artist.password);
  if (!ok) {
    await redis
      .multi()
      .incr(limitKey)
      .expire(limitKey, Number(process.env.LOCK_SECONDS))
      .exec();
    throw fail(400, "Current password is incorrect");
  }

  if (currentPassword === newPassword)
    throw fail(400, "New password must be different");

  const password = await bcrypt.hash(newPassword, 10);
  await artist.updateOne({ _id: artistId }, { $set: { password } });

  await redis.del(limitKey);
  await tokenService.revokeAllSessions(artistId);

  sendPasswordChangedEmail({ to: Artist.email }).catch((err) =>
    console.error("Password-changed email failed:", err.message),
  );
};
