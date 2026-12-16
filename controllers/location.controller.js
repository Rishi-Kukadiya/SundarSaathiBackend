import {
  getActiveAreasByCity,
  getActiveCities,
  createCity,
  addAreas,
  listCities,
  updateCityStatus,
  updateAreaStatus,
} from "../services/location.service.js";
import { handle } from "../utils/responseHandler.js";

export const updateareaStatus = async (req, res) => {
  try {
    const data = await updateAreaStatus({
      areaId: req.params.areaId,
      isActive: req.body.is_active,
    });
    return res.status(200).json({
      success: true,
      message: data.is_active ? "Area is now active" : "Area is now hidden",
      data,
    });
  } catch (err) {
    return handle(res, err);
  }
};

export const updatecityStatus = async (req, res) => {
  try {
    const data = await updateCityStatus({
      cityId: req.params.cityId,
      isActive: req.body.is_active,
    });
    return res.status(200).json({
      success: true,
      message: data.is_active ? "City is now active" : "City is now hidden",
      data,
    });
  } catch (err) {
    return handle(res, err);
  }
};

export const listcities = async (req, res) => {
  try {
    const data = await listCities(res.locals.query);
    return res.status(200).json({ success: true, data });
  } catch (err) {
    return handle(res, err);
  }
};

export const addareas = async (req, res) => {
  try {
    const data = await addAreas({
      cityId: req.params.cityId,
      areas: req.body.areas,
    });
    const added = data.savedCount > 0;
    return res.status(added ? 201 : 200).json({
      success: true,
      message: added
        ? `${data.savedCount} area(s) added`
        : "No areas were added",
      data,
    });
  } catch (err) {
    return handle(res, err);
  }
};

export const createcity = async (req, res) => {
  try {
    const data = await createCity(req.body);
    return res
      .status(201)
      .json({ success: true, message: "City created", data });
  } catch (err) {
    return handle(res, err);
  }
};

const getCities = async (req, res) => {
  try {
    const data = await getActiveCities();
    return res.status(200).json({ success: true, data });
  } catch (err) {
    return res
      .status(500)
      .json({ success: false, message: "Internal server error" });
  }
};

const getAreasByCity = async (req, res) => {
  try {
    const data = await getActiveAreasByCity(req.params.cityId);
    return res.status(200).json({ success: true, data });
  } catch (err) {
    return res.status(err.status || 500).json({
      success: false,
      message: err.status ? err.message : "Internal server error",
    });
  }
};

export { getCities, getAreasByCity };
