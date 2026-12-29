import * as facialService from "../../services/facial/facial.service.js";
import { handle } from "../../utils/responseHandler.js";

export const createFacialService = async (req, res) => {
  try {
    const data = await facialService.createFacialService({
      data: req.body,
      adminId: req.adminId,
    });
    return res
      .status(201)
      .json({ success: true, message: "Facial service created", data });
  } catch (err) {
    return handle(res, err);
  }
};

export const listFacialServices = async (req, res) => {
  try {
    const data = await facialService.listFacialServices(res.locals.query);
    return res.status(200).json({ success: true, data });
  } catch (err) {
    return handle(res, err);
  }
};

export const updateFacialService = async (req, res) => {
  try {
    const data = await facialService.updateFacialService({
      facialId: req.params.facialId,
      data: req.body,
    });
    return res
      .status(200)
      .json({ success: true, message: "Facial service updated", data });
  } catch (err) {
    return handle(res, err);
  }
};

export const updateFacialServiceStatus = async (req, res) => {
  try {
    const data = await facialService.updateFacialServiceStatus({
      facialId: req.params.facialId,
      isActive: req.body.is_active,
    });
    return res.status(200).json({
      success: true,
      message: data.is_active
        ? "Facial service is now visible"
        : "Facial service is now hidden",
      data,
    });
  } catch (err) {
    return handle(res, err);
  }
};

export const deleteFacialService = async (req, res) => {
  try {
    const data = await facialService.deleteFacialService({
      facialId: req.params.facialId,
    });
    return res
      .status(200)
      .json({ success: true, message: "Facial service deleted", data });
  } catch (err) {
    return handle(res, err);
  }
};
