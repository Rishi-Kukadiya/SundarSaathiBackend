import crypto from "crypto";
import { redis } from "../configs/redis.config.js";
import { otp_purpose as config } from "../configs/otp.config.js";
const fail = (status, message) => Object.assign(new Error(message), { status });

export const getRules = (purpose) => {
  const rules = config[purpose];
  if (!rules) throw new Error(`Unknown OTP purpose: ${purpose}`);
  return rules;
};

export const keys = (purpose, subject) => ({
  otp: `otp:${purpose}:${subject}`,
  cooldown: `otp_cd:${purpose}:${subject}`,
  count: `otp_cnt:${purpose}:${subject}`,
});

export const generateCode = (length) =>
  crypto
    .randomInt(0, 10 ** length)
    .toString()
    .padStart(length, "0");

export const hashCode = (purpose, subject, code) =>
  crypto
    .createHmac("sha256", process.env.OTP_SECRET)
    .update(`${purpose}:${subject}:${code}`)
    .digest("hex");

export const incrWithExpiry = async (key, ttlSeconds) => {
  const [[, value]] = await redis
    .multi()
    .incr(key)
    .expire(key, ttlSeconds, "NX")
    .exec();
  return value;
};

export const issue = async ({ purpose, subject, ip }) => {
  const rules = getRules(purpose);
  const k = keys(purpose, subject);

  if (ip) {
    const ipCount = await incrWithExpiry(`rl:otp:ip:${purpose}:${ip}`, 3600);
    if (ipCount > rules.maxSendsPerHourPerIp)
      throw fail(429, "Too many requests. Please try again later");
  }

  const cooldownSet = await redis.set(
    k.cooldown,
    "1",
    "EX",
    rules.cooldownSeconds,
    "NX",
  );
  if (!cooldownSet)
    throw fail(429, "Please wait before requesting another code");

  const sendCount = await incrWithExpiry(k.count, 3600);
  if (sendCount > rules.maxSendsPerHour)
    throw fail(429, "Too many requests. Please try again later");

  const code = generateCode(rules.length);

  await redis
    .multi()
    .del(k.otp)
    .hset(k.otp, { code_hash: hashCode(purpose, subject, code), attempts: 0 })
    .expire(k.otp, rules.ttlSeconds)
    .exec();

  return { code, expiresInSeconds: rules.ttlSeconds };
};

export const invalidate = ({ purpose, subject }) =>
  redis.del(keys(purpose, subject).otp);

redis.defineCommand("otpAttempt", {
  numberOfKeys: 1,
  lua: `
    local d = redis.call('HMGET', KEYS[1], 'code_hash', 'attempts')
    if not d[1] then return {0} end

    local attempts = redis.call('HINCRBY', KEYS[1], 'attempts', 1)
    if attempts > tonumber(ARGV[1]) then
      redis.call('DEL', KEYS[1])
      return {-1}
    end

    return {1, d[1], attempts}
  `,
});

const INVALID = () => fail(400, "Invalid or expired code");

export const verify = async ({ purpose, subject, code }) => {
  const rules = getRules(purpose);
  const k = keys(purpose, subject);

  if (
    typeof code !== "string" ||
    code.length !== rules.length ||
    !/^\d+$/.test(code)
  ) {
    throw INVALID();
  }

  const [status, storedHash, attempts] = await redis.otpAttempt(
    k.otp,
    rules.maxAttempts,
  );
  console.log(status); 
  if (status !== 1) throw INVALID();

  const provided = Buffer.from(hashCode(purpose, subject, code), "hex");
  const stored = Buffer.from(storedHash, "hex");
  const match =
    provided.length === stored.length &&
    crypto.timingSafeEqual(provided, stored);

  if (!match) {
    if (Number(attempts) >= rules.maxAttempts) await redis.del(k.otp);
    throw INVALID();
  }

  const deleted = await redis.del(k.otp);
  if (deleted !== 1) throw INVALID();

  return true;
};
