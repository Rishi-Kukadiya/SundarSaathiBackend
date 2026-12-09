import transporter from "../configs/mail.config.js";

const templates = {
  artist_forgot_password: {
    subject: "Your password reset code",
    intro: "Use this code to reset your password.",
  },
  // add a template here for every new OTP purpose
};

export const sendOtpEmail = async ({ to, code, purpose, expiresInSeconds }) => {
  const template = templates[purpose];
  if (!template) throw new Error(`No email template for purpose: ${purpose}`);

  const minutes = Math.round(expiresInSeconds / 60);

  await transporter.sendMail({
    from: `"${process.env.MAIL_FROM_NAME}" <${process.env.MAIL_USER}>`,
    to,
    subject: template.subject,
    text:
      `${template.intro}\n\n` +
      `Your code: ${code}\n\n` +
      `It expires in ${minutes} minutes. If you did not request this, you can ignore this email. ` +
      `Never share this code with anyone.`,
    html:
      `<p>${template.intro}</p>` +
      `<p style="font-size:24px;letter-spacing:4px;"><strong>${code}</strong></p>` +
      `<p>It expires in ${minutes} minutes. If you did not request this, you can ignore this email.</p>` +
      `<p>Never share this code with anyone.</p>`,
  });
};

export const sendPasswordChangedEmail = async ({ to }) => {
  await transporter.sendMail({
    from: `"${process.env.MAIL_FROM_NAME}" <${process.env.MAIL_USER}>`,
    to,
    subject: "Your password was changed",
    text: "Your password was just changed. If this was not you, please contact support immediately.",
  });
};

const parseDevice = (ua = "") => ({
  browser: /Edg\//.test(ua)
    ? "Edge"
    : /OPR\//.test(ua)
      ? "Opera"
      : /Firefox\//.test(ua)
        ? "Firefox"
        : /Chrome\//.test(ua)
          ? "Chrome"
          : /Safari\//.test(ua)
            ? "Safari"
            : "Unknown browser",
  os: /Windows/.test(ua)
    ? "Windows"
    : /Android/.test(ua)
      ? "Android"
      : /iPhone|iPad/.test(ua)
        ? "iOS"
        : /Mac OS X/.test(ua)
          ? "macOS"
          : /Linux/.test(ua)
            ? "Linux"
            : "Unknown OS",
  device: /Mobi|Android|iPhone/.test(ua) ? "Mobile" : "Desktop",
});

export const sendAdminLoginAlert = async ({ to, ip, userAgent }) => {
  const { browser, os, device } = parseDevice(userAgent);
  const time = new Date().toLocaleString("en-IN", { timeZone: "Asia/Kolkata" });

  await transporter.sendMail({
    from: `"${process.env.MAIL_FROM_NAME}" <${process.env.MAIL_USER}>`,
    to,
    subject: "New admin login detected",
    text:
      `A new admin login was detected.\n\nTime: ${time} (IST)\nIP address: ${ip}\n` +
      `Device: ${device}\nBrowser: ${browser}\nSystem: ${os}\n\n` +
      `If this was not you, change your admin password immediately.`,
  });
};
