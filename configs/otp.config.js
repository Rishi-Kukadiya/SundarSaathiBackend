export const otp_purpose = {
  artist_forgot_password: {
    length: Number(process.env.OTP_LENGTH),
    ttlSeconds: Number(process.env.OTP_TTL),
    maxAttempts: Number(process.env.OTP_MAX_ATTEMPTS),
    cooldownSeconds: Number(process.env.OTP_COOLDOWN),
    maxSendsPerHour: Number(process.env.OTP_MAX_SEND_PER_HOUR),
    maxSendsPerHourPerIp: Number(process.env.OTP_IP_PER_HOUR),
  },
  artist_email_verify: {
    length: Number(process.env.OTP_LENGTH),
    ttlSeconds: Number(process.env.OTP_TTL),
    maxAttempts: Number(process.env.OTP_MAX_ATTEMPTS),
    cooldownSeconds: Number(process.env.OTP_COOLDOWN),
    maxSendsPerHour: Number(process.env.OTP_MAX_SEND_PER_HOUR),
    maxSendsPerHourPerIp: Number(process.env.OTP_IP_PER_HOUR),
  },
};

const REQUIRED_FIELDS = [
  "length",
  "ttlSeconds",
  "maxAttempts",
  "cooldownSeconds",
  "maxSendsPerHour",
  "maxSendsPerHourPerIp",
];

export const validateOtpConfig = () => {
  const problems = [];

  if (!process.env.OTP_SECRET || process.env.OTP_SECRET.length < 32) {
    problems.push("OTP_SECRET must be set and at least 32 characters");
  }

  for (const [purpose, rules] of Object.entries(otp_purpose)) {
    for (const field of REQUIRED_FIELDS) {
      if (!Number.isInteger(rules[field]) || rules[field] <= 0) {
        problems.push(
          `${purpose}.${field} must be a positive integer (got ${rules[field]})`,
        );
      }
    }
    if (rules.length > 10)
      problems.push(`${purpose}.length must be 10 or less`);
  }

  if (problems.length) {
    throw new Error(`Invalid OTP configuration:\n- ${problems.join("\n- ")}`);
  }
};
