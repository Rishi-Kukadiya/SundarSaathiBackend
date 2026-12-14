import * as mehndiService from "../../services/mehndi/filterdesign.service.js";
import { handle } from "../../utils/responseHandler.js"; // controllers/mehndi.admin.controller.js  (add this)

export const listDesigns = async (req, res) => {
  try {
    const data = await mehndiService.listDesigns(res.locals.query);
    return res.status(200).json({ success: true, data });
  } catch (err) {
    return handle(res, err);
  }
};

export const listAttributes = async (req, res) => {
  try {
    const data = await mehndiService.listAttributes(res.locals.query);
    return res.status(200).json({ success: true, data });
  } catch (err) {
    return handle(res, err);
  }
};
