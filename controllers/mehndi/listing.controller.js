import * as mehndiService from "../../services/mehndi/listing.service.js";
import { handle } from "../../utils/responseHandler.js";

export const createDesign = async (req, res) => {
  try {
    const data = await mehndiService.createDesign({
      data: req.body,
      adminId: req.adminId,
    });
    return res
      .status(201)
      .json({ success: true, message: "Design created", data });
  } catch (err) {
    return handle(res, err);
  }
};

export const updateDesign = async (req, res) => {
  try {
    const data = await mehndiService.updateDesign({
      designId: req.params.designId,
      data: req.body,
    });
    return res
      .status(200)
      .json({ success: true, message: "Design updated", data });
  } catch (err) {
    return handle(res, err);
  }
};

export const updateDesignStatus = async (req, res) => {
  try {
    const data = await mehndiService.updateDesignStatus({
      designId: req.params.designId,
      isActive: req.body.is_active,
    });
    return res.status(200).json({
      success: true,
      message: data.is_active
        ? "Design is now visible"
        : "Design is now hidden",
      data,
    });
  } catch (err) {
    return handle(res, err);
  }
};

export const deleteDesign = async (req, res) => {
  try {
    const data = await mehndiService.deleteDesign({
      designId: req.params.designId,
    });
    return res
      .status(200)
      .json({ success: true, message: "Design deleted", data });
  } catch (err) {
    return handle(res, err);
  }
};
