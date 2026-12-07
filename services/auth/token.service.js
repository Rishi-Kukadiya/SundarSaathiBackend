import crypto from "crypto";
import jwt from "jsonwebtoken";
import { redis } from "../../configs/redis.config.js";

const hashToken = (token) =>
  crypto.createHash("sha256").update(token).digest("hex");

export const signAccessToken = ({ artistId, sid, ver }) =>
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

redis.defineCommand("rotateSession", {
  numberOfKeys: 1,
  lua: `
    local d = redis.call('HMGET', KEYS[1], 'rt_hash', 'artist_id', 'created_at')
    if not d[1] then return {0} end

    -- old/replayed refresh token: kill the session
    if d[1] ~= ARGV[1] then
      redis.call('DEL', KEYS[1])
      redis.call('SREM', 'artist_sessions:' .. d[2], ARGV[6])
      return {-1}
    end

    -- hard maximum session age
    if (tonumber(ARGV[4]) - tonumber(d[3])) > tonumber(ARGV[5]) then
      redis.call('DEL', KEYS[1])
      redis.call('SREM', 'artist_sessions:' .. d[2], ARGV[6])
      return {0}
    end

    redis.call('HSET', KEYS[1], 'rt_hash', ARGV[2])
    local ver = redis.call('HINCRBY', KEYS[1], 'ver', 1)
    redis.call('EXPIRE', KEYS[1], ARGV[3])
    redis.call('EXPIRE', 'artist_sessions:' .. d[2], ARGV[3])
    return {1, ver, d[2]}
  `,
});

export const rotateSession = async (sid, oldRefreshToken) => {
  const newRefreshToken = `${sid}.${crypto.randomBytes(32).toString("hex")}`;

  const [status, ver, artistId] = await redis.rotateSession(
    `session:${sid}`,
    hashToken(oldRefreshToken),
    hashToken(newRefreshToken),
    Number(process.env.SESSION_TTL),
    Date.now(),
    Number(process.env.MAX_SESSION_AGE_MS),
    sid,
  );

  return { status, ver, artistId, newRefreshToken };
};

export const destroySession = async (sid, artistId) => {
  await redis
    .multi()
    .del(`session:${sid}`)
    .srem(`artist_sessions:${artistId}`, sid)
    .exec();
};



const UUID_RE = /^[0-9a-f-]{36}$/;
export const revokeSession = async (refreshToken) => {
  if (typeof refreshToken !== 'string') return;
  const sid = refreshToken.split('.')[0];
  if (!UUID_RE.test(sid)) return;

  const [storedHash, artistId] = await redis.hmget(`session:${sid}`, 'rt_hash', 'artist_id');
  if (!storedHash || storedHash !== hashToken(refreshToken)) return;

  await destroySession(sid, artistId);
};

export const revokeAllSessions = async (artistId) => {
  const sids = await redis.smembers(`artist_sessions:${artistId}`);
  const m = redis.multi();
  sids.forEach((sid) => m.del(`session:${sid}`));
  m.del(`artist_sessions:${artistId}`);
  await m.exec();
};

