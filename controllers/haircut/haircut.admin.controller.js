import * as haircutService from "../../services/haircut/haircut.service.js";
import { handle } from "../../utils/responseHandler.js";

export const createStyle = async (req, res) => {
  try {
    const data = await haircutService.createStyle({
      data: req.body,
      adminId: req.adminId,
    });
    return res
      .status(201)
      .json({ success: true, message: "Hair style created", data });
  } catch (err) {
    return handle(res, err);
  }
};

export const listStyles = async (req, res) => {
  try {
    const data = await haircutService.listStyles(res.locals.query);
    return res.status(200).json({ success: true, data });
  } catch (err) {
    return handle(res, err);
  }
};

export const updateStyle = async (req, res) => {
  try {
    const data = await haircutService.updateStyle({
      styleId: req.params.styleId,
      data: req.body,
    });
    return res
      .status(200)
      .json({ success: true, message: "Hair style updated", data });
  } catch (err) {
    return handle(res, err);
  }
};

export const updateStyleStatus = async (req, res) => {
  try {
    const data = await haircutService.updateStyleStatus({
      styleId: req.params.styleId,
      isActive: req.body.is_active,
    });
    return res.status(200).json({
      success: true,
      message: data.is_active ? "Style is now visible" : "Style is now hidden",
      data,
    });
  } catch (err) {
    return handle(res, err);
  }
};

export const deleteStyle = async (req, res) => {
  try {
    const data = await haircutService.deleteStyle({
      styleId: req.params.styleId,
    });
    return res
      .status(200)
      .json({ success: true, message: "Hair style deleted", data });
  } catch (err) {
    return handle(res, err);
  }
};

export const createAddon = async (req, res) => {
  try {
    const data = await haircutService.createAddon({
      data: req.body,
      adminId: req.adminId,
    });
    return res
      .status(201)
      .json({ success: true, message: "Add-on created", data });
  } catch (err) {
    return handle(res, err);
  }
};

export const listAddons = async (req, res) => {
  try {
    const data = await haircutService.listAddons(res.locals.query);
    return res.status(200).json({ success: true, data });
  } catch (err) {
    return handle(res, err);
  }
};

export const updateAddon = async (req, res) => {
  try {
    const data = await haircutService.updateAddon({
      addonId: req.params.addonId,
      data: req.body,
    });
    return res
      .status(200)
      .json({ success: true, message: "Add-on updated", data });
  } catch (err) {
    return handle(res, err);
  }
};
