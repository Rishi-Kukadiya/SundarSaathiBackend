import crypto from "crypto";
import jwt from "jsonwebtoken";
import { redis } from "../configs/redis.config.js";

const hashToken = (token) =>
  crypto.createHash("sha256").update(token).digest("hex");

const signAccessToken = ({ artistId, sid, ver }) =>
  jwt.sign({ sub: artistId, sid, ver }, process.env.ACCESS_SECRET, {
    expiresIn: Number(process.env.ACCESS_TTL),
  });

export const createSession = async (artistId) => {
  const sid = crypto.randomUUID();
  const refreshToken = `${sid}.${crypto.randomBytes(32).toString("hex")}`;
  const ver = 1;

  await redis
    .multi()
    .hset(`session:${sid}`, {
      artist_id: String(artistId),
      rt_hash: hashToken(refreshToken),
      ver,
      created_at: Date.now(),
    })
    .expire(`session:${sid}`, Number(process.env.SESSION_TTL))
    .sadd(`artist_sessions:${artistId}`, sid)
    .expire(`artist_sessions:${artistId}`, Number(process.env.SESSION_TTL))
    .exec();

  const accessToken = signAccessToken({ artistId, sid, ver });
  return { accessToken, refreshToken };
};
