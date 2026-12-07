export const otp_purpose = {
  artist_forgot_password: {
    length: Number(process.env.OTP_LENGTH),
    ttlSeconds: Number(process.env.OTP_TTL),
    maxAttempts: Number(process.env.OTP_MAX_ATTEMPTS),
    cooldownSeconds: Number(process.env.OTP_COOLDOWN),
    maxSendsPerHour: Number(process.env.OTP_MAX_SEND_PER_HOUR),
    maxSendsPerHourPerIp: Number(process.env.OTP_IP_PER_HOUR),
  },
};


