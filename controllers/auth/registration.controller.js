import registerartist from "../../services/auth/registration.service.js";

const register = async (req, res) => {
  try {
    const artist = await registerartist(req.body);
    return res.status(201).json({
      success: true,
      message: "Registration successful",
      data: artist,
    });
  } catch (err) {
    if (err.code === 11000) {
      return res
        .status(409)
        .json({ success: false, message: "Email or phone already registered" });
    }
    return res.status(err.status || 500).json({
      success: false,
      message: err.status ? err.message : "Internal server error",
    });
  }
};

export default register;
