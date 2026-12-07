import artist from "../../models/artist.model.js";
import bcrypt from "bcrypt";
import * as otp from "../otp.service.js";
import * as tokenService from "./token.service.js";
import {
  sendOtpEmail,
  sendPasswordChangedEmail,
} from "../../utils/smpt.delivery.js";

const PURPOSE = "artist_forgot_password";

export const requestPasswordReset = async ({ email, ip }) => {
  const Artist = await artist
    .findOne({ email })
    .select("_id email profile_status");

  if (!Artist || Artist.profile_status !== "active") {
    return;
  }

  const subject = `artist:${Artist._id}`;

  let issued;
  try {
    issued = await otp.issue({ purpose: PURPOSE, subject, ip });
  } catch (err) {
    if (err.status === 429) return;
    throw err;
  }

  try {
    await sendOtpEmail({
      to: Artist.email,
      code: issued.code,
      purpose: PURPOSE,
      expiresInSeconds: issued.expiresInSeconds,
    });
  } catch (err) {
    await otp.invalidate({ purpose: PURPOSE, subject });
    throw err;
  }
};

const failReset = () =>
  Object.assign(new Error("Invalid or expired code"), { status: 400 });

export const resetPassword = async ({ email, otp: code, newPassword }) => {
  const Artist = await artist
    .findOne({ email })
    .select("_id email profile_status");

  if (!Artist || Artist.profile_status !== "active") throw failReset();

  // throws the generic 400 on a wrong, expired or used code
  await otp.verify({ purpose: PURPOSE, subject: `artist:${Artist._id}`, code });

  const password = await bcrypt.hash(newPassword, 10);
  await artist.updateOne({ _id: Artist._id }, { $set: { password } });

  await tokenService.revokeAllSessions(Artist._id);

  sendPasswordChangedEmail({ to: Artist.email }).catch((err) =>
    console.error("Password-changed email failed:", err.message),
  );
};
