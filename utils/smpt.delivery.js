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
