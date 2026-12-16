import city from "../models/city.model.js";
import area from "../models/area.model.js";
import { toSlug } from "../utils/slug.js";
import { fail } from "../utils/httpErrors.js";
import { areaItemSchema } from "../validators/location.validator.js";

const PAGE_SIZE = 20;
const escapeRegex = (text) => text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

export const updateAreaStatus = async ({ areaId, isActive }) => {
  const areas = await area
    .findByIdAndUpdate(
      areaId,
      { $set: { is_active: isActive } },
      { returnDocument: "after" },
    )
    .select("city_id name slug pincodes is_active")
    .populate("city_id", "name is_active")
    .lean();

  if (!areas) throw fail(404, "Area not found");

  const cities = areas.city_id;

  return {
    _id: areas._id,
    name: areas.name,
    slug: areas.slug,
    pincodes: areas.pincodes,
    is_active: areas.is_active,
    city: cities
      ? { _id: cities._id, name: cities.name, is_active: cities.is_active }
      : null,
    visible: Boolean(cities && cities.is_active && areas.is_active), 
  };
};

export const updateCityStatus = async ({ cityId, isActive }) => {
  const cities = await city
    .findByIdAndUpdate(
      cityId,
      { $set: { is_active: isActive } },
      { returnDocument: "after" },
    )
    .select("name slug state is_active")
    .lean();

  if (!cities) throw fail(404, "City not found");

  return cities;
};

export const listCities = async ({ page, search, status }) => {
  const isPincodeSearch = /^\d+$/.test(search);
  const nameRegex =
    search && !isPincodeSearch ? new RegExp(escapeRegex(search), "i") : null;

  const cityFilter = {};
  if (status === "active") cityFilter.is_active = true;
  if (status === "hidden") cityFilter.is_active = false;

  if (search) {
    const areaFilter = isPincodeSearch
      ? { pincodes: { $regex: `^${search}` } }
      : { name: nameRegex };
    const cityIdsFromAreas = await area.distinct("city_id", areaFilter);

    cityFilter.$or = [{ _id: { $in: cityIdsFromAreas } }];
    if (nameRegex) cityFilter.$or.push({ name: nameRegex });
  }

  const [cities, total] = await Promise.all([
    city
      .find(cityFilter)
      .select("name slug state is_active created_at")
      .collation({ locale: "en", strength: 2 })
      .sort({ name: 1, _id: 1 })
      .skip((page - 1) * PAGE_SIZE)
      .limit(PAGE_SIZE)
      .lean(),
    city.countDocuments(cityFilter),
  ]);

  const areas = cities.length
    ? await area
        .find({ city_id: { $in: cities.map((c) => c._id) } })
        .select("city_id name slug pincodes is_active")
        .collation({ locale: "en", strength: 2 })
        .sort({ name: 1 })
        .lean()
    : [];

  const byCity = new Map();
  for (const a of areas) {
    const key = String(a.city_id);
    if (!byCity.has(key)) byCity.set(key, []);
    byCity.get(key).push(a);
  }

  const items = cities.map((c) => {
    const all = byCity.get(String(c._id)) || [];

    // no search, or the city name matched: show every area. Otherwise show only the matching areas
    const cityMatches = !search || (nameRegex ? nameRegex.test(c.name) : false);
    const shown = cityMatches
      ? all
      : all.filter((a) =>
          isPincodeSearch
            ? a.pincodes.some((p) => p.startsWith(search))
            : nameRegex.test(a.name),
        );

    return {
      _id: c._id,
      name: c.name,
      slug: c.slug,
      state: c.state,
      is_active: c.is_active,
      created_at: c.created_at,
      area_count: all.length,
      active_area_count: all.filter((a) => a.is_active).length,
      areas: shown.map((a) => ({
        _id: a._id,
        name: a.name,
        slug: a.slug,
        pincodes: a.pincodes,
        is_active: a.is_active,
        visible: c.is_active && a.is_active, // customers see an area only when both flags are on
      })),
    };
  });

  return {
    items,
    page,
    pageSize: PAGE_SIZE,
    total,
    totalPages: Math.ceil(total / PAGE_SIZE),
  };
};

export const addAreas = async ({ cityId, areas }) => {
  const cityExists = await city.exists({ _id: cityId });
  if (!cityExists) throw fail(404, "City not found");

  const skipped = [];
  const valid = [];
  const seen = new Set();

  areas.forEach((item, index) => {
    const label =
      typeof item?.name === "string" ? item.name : `item ${index + 1}`;

    const { error, value } = areaItemSchema.validate(item);
    if (error) {
      skipped.push({
        index,
        name: label,
        reason: error.details.map((d) => d.message).join("; "),
      });
      return;
    }

    const slug = toSlug(value.name);
    if (!slug) {
      skipped.push({
        index,
        name: label,
        reason: "Name must contain English letters or numbers",
      });
      return;
    }
    if (seen.has(slug)) {
      skipped.push({ index, name: label, reason: "Repeated in this request" });
      return;
    }
    seen.add(slug);

    valid.push({
      index,
      name: value.name,
      slug,
      pincodes: [...new Set(value.pincodes)],
    });
  });

  const saved = [];

  if (valid.length) {
    let result;
    try {
      result = await area.bulkWrite(
        valid.map((a) => ({
          updateOne: {
            filter: { city_id: cityId, slug: a.slug },
            update: {
              $setOnInsert: {
                name: a.name,
                pincodes: a.pincodes,
                is_active: true,
              },
            },
            upsert: true,
          },
        })),
        { ordered: false },
      );
    } catch (err) {
      if (err.code === 11000) {
        throw fail(
          409,
          "Another request is adding the same areas. Reload the list and retry",
        );
      }
      throw err;
    }

    const upserted = result.upsertedIds || {};
    valid.forEach((a, i) => {
      if (upserted[i] !== undefined) {
        saved.push({
          _id: upserted[i],
          name: a.name,
          slug: a.slug,
          pincodes: a.pincodes,
          is_active: true,
        });
      } else {
        skipped.push({
          index: a.index,
          name: a.name,
          reason: "Already exists in this city",
        });
      }
    });
  }

  skipped.sort((x, y) => x.index - y.index);

  return {
    saved,
    skipped,
    savedCount: saved.length,
    skippedCount: skipped.length,
  };
};

export const createCity = async ({ name, state }) => {
  if (state.toLowerCase() != "gujarat")
    throw fail(400, "state must be the gujarat only!");
  const slug = toSlug(name);
  if (!slug)
    throw fail(400, "City name must contain letters or numbers in English");
  if (!toSlug(state))
    throw fail(400, "State must contain letters or numbers in English");

  try {
    const created = await city.create({ name, slug, state });
    return created.toObject();
  } catch (err) {
    if (err.code === 11000)
      throw fail(409, "A city with this name already exists");
    if (err.name === "ValidationError")
      throw fail(
        400,
        Object.values(err.errors)
          .map((e) => e.message)
          .join(", "),
      );
    throw err;
  }
};

const getActiveCities = async () => {
  const cityIds = await area.distinct("city_id", { is_active: true });

  return city
    .find({ _id: { $in: cityIds }, is_active: true })
    .select("_id name slug state")
    .sort({ name: 1 })
    .lean();
};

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
