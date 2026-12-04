import city from "../models/city.model.js";
import area from "../models/area.model.js";

const getActiveCities = () =>
  city
    .find({ is_active: true })
    .select("_id name slug state")
    .sort({ name: 1 })
    .lean();

const getActiveAreasByCity = async (cityId) => {
  const cites = await city
    .findOne({ _id: cityId, is_active: true })
    .select("_id");
  if (!cites) throw Object.assign(new Error("City not found"), { status: 404 });

  return area
    .find({ city_id: cityId, is_active: true })
    .select("_id name slug pincodes")
    .sort({ name: 1 })
    .lean();
};

export { getActiveAreasByCity, getActiveCities };
