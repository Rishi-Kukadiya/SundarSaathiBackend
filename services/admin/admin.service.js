import bcrypt from "bcrypt";
import admin from "../../models/admin.model.js";
import { redis } from "../../configs/redis.config.js";
import * as tokenService from "../auth/token.service.js";
import { sendAdminLoginAlert } from "../../utils/smpt.delivery.js";

const MAX_ATTEMPTS = Number(process.env.ADMIN_LOGGIN_MAX_ATTEMPTS);
const LOCK_SECONDS = Number(process.env.ADMIN_LOCK_SECONDS);
const DUMMY_HASH = bcrypt.hashSync("dummy-password", 10);

const fail = (status, message) => Object.assign(new Error(message), { status });

export const login = async ({ identifier, password, ip, userAgent }) => {
  const limitKeys = [
    `rl:admin-login:ip:${ip}`,
    `rl:admin-login:id:${identifier}`,
  ];


  const counts = await Promise.all(limitKeys.map((k) => redis.get(k)));
  if (counts.some((c) => Number(c) >= MAX_ATTEMPTS)) {
    throw fail(429, "Too many failed attempts. Please try again later");
  }

  const query = identifier.includes("@")
    ? { email: identifier }
    : { phone: identifier };
  const Admin = await admin
    .findOne(query)
    .select("+password name email status");

  const ok = await bcrypt.compare(
    password,
    Admin ? Admin.password : DUMMY_HASH,
  );

  if (!Admin || !ok || Admin.status !== "active") {
    const m = redis.multi();
    limitKeys.forEach((k) => m.incr(k).expire(k, LOCK_SECONDS));
    await m.exec();
    throw fail(401, "Invalid credentials");
  }

  await redis.del(limitKeys[1]);

  const { accessToken, refreshToken } = await tokenService.createSession(
    Admin._id,
  );

  sendAdminLoginAlert({ to: Admin.email, ip, userAgent }).catch((err) =>
    console.error("Admin login alert failed:", err.message),
  );

  return {
    accessToken,
    refreshToken,
    admin: { _id: Admin._id, name: Admin.name, email: Admin.email },
  };
};

export const refresh = async (refreshToken) => {
  const sid =
    typeof refreshToken === "string" ? refreshToken.split(".")[0] : null;
  if (!sid || !/^[0-9a-f-]{36}$/.test(sid))
    throw fail(401, "Session timed out");

  const { status, ver, artistId, newRefreshToken } =
    await tokenService.rotateSession(sid, refreshToken);
  if (status !== 1) throw fail(401, "Session timed out");

  const Admin = await admin.findById(artistId).select("status");
  if (!Admin || Admin.status !== "active") {
    await tokenService.destroySession(sid, artistId);
    throw fail(401, "Session timed out");
  }

  const accessToken = tokenService.signAccessToken({ artistId, sid, ver });
  return { accessToken, refreshToken: newRefreshToken };
};

export const logout = (refreshToken) =>
  tokenService.revokeSession(refreshToken);
export const logoutAll = (adminId) => tokenService.revokeAllSessions(adminId);
