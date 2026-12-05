import service from "../models/service.model.js";

export const getActiveServices = () =>
  service
    .find({ is_active: true })
    .select("_id name slug")
    .sort({ name: 1 })
    .lean();