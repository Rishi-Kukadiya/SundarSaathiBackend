import * as sessionService from "../../services/admin/verfiyartist.service.js";

const handle = (res, err) =>
  res.status(err.status || 500).json({
    success: false,
    message: err.status ? err.message : "Internal server error",
  });

export const start = async (req, res) => {
  try {
    const data = await sessionService.startSession(
      req.params.artistId,
      req.get("x-session-token"),
    );
    return res.status(200).json({ success: true, data });
  } catch (err) {
    return handle(res, err);
  }
};

export const end = async (req, res) => {
  try {
    await sessionService.endSession(
      req.params.artistId,
      req.get("x-session-token"),
    );
    return res.status(200).json({ success: true, message: "Session ended" });
  } catch (err) {
    return handle(res, err);
  }
};

export const sendEmailOtp = async (req, res) => {
  try {
    const data = await sessionService.sendEmailOtp({
      artistId: req.params.artistId,
      ip: req.ip,
    });
    return res.status(200).json({
      success: true,
      message: "Verification code sent to the artist's email",
      data,
    });
  } catch (err) {
    return handle(res, err);
  }
};

export const verifyEmailOtp = async (req, res) => {
  try {
    const data = await sessionService.verifyEmailOtp({
      artistId: req.params.artistId,
      code: req.body.otp,
    });
    return res
      .status(200)
      .json({ success: true, message: "Email verified", data });
  } catch (err) {
    return handle(res, err);
  }
};

export const markPhoneVerified = async (req, res) => {
  try {
    const data = await sessionService.markPhoneVerified({
      artistId: req.params.artistId,
    });
    return res
      .status(200)
      .json({ success: true, message: "Phone marked as verified", data });
  } catch (err) {
    return handle(res, err);
  }
};

export const approve = async (req, res) => {
  try {
    const data = await sessionService.approveArtist({
      artistId: req.params.artistId,
    });
    return res
      .status(200)
      .json({ success: true, message: "Artist approved", data });
  } catch (err) {
    return handle(res, err);
  }
};

export const noAnswer = async (req, res) => {
  try {
    const data = await sessionService.recordNoAnswer({
      artistId: req.params.artistId,
    });
    const message = data.deleted
      ? "Third attempt recorded. The registration was removed"
      : `Attempt ${data.call_attempts} of 3 recorded`;
    return res.status(200).json({ success: true, message, data });
  } catch (err) {
    return handle(res, err);
  }
};


export const remove = async (req, res) => {
  try {
    const data = await sessionService.deleteArtist({
      artistId: req.params.artistId,
    });
    return res
      .status(200)
      .json({ success: true, message: "Artist deleted", data });
  } catch (err) {
    return handle(res, err);
  }
};
