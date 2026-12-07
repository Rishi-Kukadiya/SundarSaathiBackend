import bcrypt from "bcrypt";
import artist from "../../models/artist.model.js";
import { redis } from "../../configs/redis.config.js";
import {
  createSession,
  rotateSession,
  destroySession,
  signAccessToken,
  revokeAllSessions,
  revokeSession,
} from "./token.service.js";

const DUMMY_HASH = bcrypt.hashSync("dummy-password", 10);

const fail = (status, message) => Object.assign(new Error(message), { status });

const isLocked = async (keys) => {
  const counts = await Promise.all(keys.map((k) => redis.get(k)));
  return counts.some(
    (c) => Number(c) >= Number(process.env.LOGGIN_MAX_ATTEMPTS),
  );
};

const loginFailure = async (keys) => {
  const m = redis.multi();
  keys.forEach((k) => m.incr(k).expire(k, Number(process.env.LOCK_SECONDS)));
  await m.exec();
};

export const login = async ({ identifier, password, ip }) => {
  const limitKeys = [`rl:login:ip:${ip}`, `rl:login:id:${identifier}`];

  if (await isLocked(limitKeys)) {
    throw fail(429, "Too many failed attempts. Please try again later");
  }

  const query = identifier.includes("@")
    ? { email: identifier }
    : { phone: identifier };
  const Artist = await artist.findOne(query).select("+password");
  const storedpassword = Artist ? Artist.password : DUMMY_HASH;
  const passwordOk = await bcrypt.compare(password, storedpassword);

  if (!Artist || !passwordOk) {
    await loginFailure(limitKeys);
    throw fail(401, "Invalid credentials");
  }

  if (Artist.profile_status === "pending") {
    throw fail(403, "Your profile is under review");
  }
  if (Artist.profile_status === "suspended") {
    throw fail(403, "Your account is suspended. Please contact support");
  }

  await redis.del(limitKeys[1]);
  const { accessToken, refreshToken } = await createSession(Artist._id);

  return {
    accessToken,
    refreshToken,
    artist: {
      _id: Artist._id,
      name: Artist.name,
      email: Artist.email,
      phone: Artist.phone,
      profile_status: Artist.profile_status,
    },
  };
};

export const refresh = async (refreshToken) => {
  const sid =
    typeof refreshToken === "string" ? refreshToken.split(".")[0] : null;
  if (!sid || !/^[0-9a-f-]{36}$/.test(sid))
    throw fail(401, "Session timed out");

  const { status, ver, artistId, newRefreshToken } = await rotateSession(
    sid,
    refreshToken,
  );

  if (status !== 1) throw fail(401, "Session timed out");

  const Artist = await artist.findById(artistId).select("profile_status");
  if (!Artist || Artist.profile_status !== "active") {
    await destroySession(sid, artistId);
    throw fail(401, "Session timed out");
  }

  const accessToken = signAccessToken({ artistId, sid, ver });
  return { accessToken, refreshToken: newRefreshToken };
};

export const logout = (refreshToken) => revokeSession(refreshToken);
export const logoutAll = (artistId) => revokeAllSessions(artistId);


