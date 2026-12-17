import HaircutStyle from "../../models/haircut/haircutprice.model.js";
import { assertAllowedImageHosts } from "../../utils/imageHost.js";
import { fail } from "../../utils/httpErrors.js";
import HaircutAddon from "../../models/haircut/haircutaddon.model.js";
import { toSlug } from "../../utils/slug.js";

const PAGE_SIZE = 20;
const escapeRegex = (text) => text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

export const createStyle = async ({ data, adminId }) => {
  assertAllowedImageHosts([data.image]);

  try {
    const style = await HaircutStyle.create({
      title: data.title,
      description: data.description,
      image: data.image,
      estimated_time_mins: data.estimated_time_mins,
      artist_payout_paise: data.artist_payout_paise,
      created_by: adminId,
    });
    return style.toObject();
  } catch (err) {
    if (err.code === 11000) {
      if (err.keyPattern?.title || err.keyValue?.title)
        throw fail(409, "A haircut style with this title already exists");
      if (err.keyPattern?.image || err.keyValue?.image)
        throw fail(409, "This image link is already used by another style");
      throw fail(409, "A haircut style with these details already exists");
    }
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

export const listStyles = async ({ page, search }) => {
  const filter = {};
  if (search) filter.title = { $regex: escapeRegex(search), $options: "i" };

  const [styles, total] = await Promise.all([
    HaircutStyle.find(filter)
      .select(
        "title description image estimated_time_mins is_active created_at +artist_payout_paise",
      )
      .sort({ created_at: -1, _id: -1 })
      .skip((page - 1) * PAGE_SIZE)
      .limit(PAGE_SIZE)
      .lean(),
    HaircutStyle.countDocuments(filter),
  ]);

  const items = styles.map((s) => ({
    _id: s._id,
    title: s.title,
    description: s.description,
    image: s.image,
    estimated_time_mins: s.estimated_time_mins,
    artist_payout_paise: s.artist_payout_paise,
    is_active: s.is_active,
    created_at: s.created_at,
  }));

  return {
    items,
    page,
    pageSize: PAGE_SIZE,
    total,
    totalPages: Math.ceil(total / PAGE_SIZE),
  };
};

const EDITABLE = [
  "title",
  "description",
  "image",
  "estimated_time_mins",
  "artist_payout_paise",
];

export const updateStyle = async ({ styleId, data }) => {
  const set = {};
  for (const key of EDITABLE) {
    if (data[key] !== undefined) set[key] = data[key];
  }

  if (!Object.keys(set).length) throw fail(400, "Nothing to update");

  if (set.image !== undefined) assertAllowedImageHosts([set.image]);

  let style;
  try {
    style = await HaircutStyle.findByIdAndUpdate(
      styleId,
      { $set: set },
      { returnDocument: "after", runValidators: true },
    )
      .select(
        "title description image estimated_time_mins is_active created_at updated_at +artist_payout_paise",
      )
      .lean();
  } catch (err) {
    if (err.code === 11000) {
      if (err.keyPattern?.title || err.keyValue?.title)
        throw fail(409, "A haircut style with this title already exists");
      if (err.keyPattern?.image || err.keyValue?.image)
        throw fail(409, "This image link is already used by another style");
      throw fail(409, "A haircut style with these details already exists");
    }
    if (err.name === "ValidationError")
      throw fail(
        400,
        Object.values(err.errors)
          .map((e) => e.message)
          .join(", "),
      );
    if (err.name === "CastError") throw fail(400, "Invalid value");
    throw err;
  }

  if (!style) throw fail(404, "Style not found");

  return style;
};

export const updateStyleStatus = async ({ styleId, isActive }) => {
  const style = await HaircutStyle.findByIdAndUpdate(
    styleId,
    { $set: { is_active: isActive } },
    { returnDocument: "after" },
  )
    .select("is_active")
    .lean();

  if (!style) throw fail(404, "Style not found");
  return { _id: style._id, is_active: style.is_active };
};

export const deleteStyle = async ({ styleId }) => {
  const removed = await HaircutStyle.findOneAndDelete({
    _id: styleId,
    is_active: false,
  })
    .select("_id")
    .lean();

  if (!removed) {
    const exists = await HaircutStyle.exists({ _id: styleId });
    if (!exists) throw fail(404, "Style not found");
    throw fail(409, "Hide the style before deleting it");
  }

  return { _id: removed._id, deleted: true };
};

export const createAddon = async ({ data, adminId }) => {
  const slug = toSlug(data.name);
  if (!slug) throw fail(400, "Name must contain letters or numbers in English");

  try {
    const addon = await HaircutAddon.create({
      name: data.name,
      slug,
      artist_payout_paise: data.artist_payout_paise,
      estimated_time_mins: data.estimated_time_mins,
      created_by: adminId,
    });
    return addon.toObject();
  } catch (err) {
    if (err.code === 11000)
      throw fail(409, "An add-on with this name already exists");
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

export const listAddons = async ({ page, search }) => {
  const filter = {};
  if (search) filter.name = { $regex: escapeRegex(search), $options: "i" };

  const [addons, total] = await Promise.all([
    HaircutAddon.find(filter)
      .select(
        "name slug estimated_time_mins is_active created_at updated_at +artist_payout_paise",
      )
      .sort({ created_at: -1, _id: -1 })
      .skip((page - 1) * PAGE_SIZE)
      .limit(PAGE_SIZE)
      .lean(),
    HaircutAddon.countDocuments(filter),
  ]);

  const items = addons.map((a) => ({
    _id: a._id,
    name: a.name,
    slug: a.slug,
    estimated_time_mins: a.estimated_time_mins,
    artist_payout_paise: a.artist_payout_paise,
    is_active: a.is_active,
    created_at: a.created_at,
    updated_at: a.updated_at,
  }));

  return {
    items,
    page,
    pageSize: PAGE_SIZE,
    total,
    totalPages: Math.ceil(total / PAGE_SIZE),
  };
};

const ADDON_EDITABLE = [
  "name",
  "artist_payout_paise",
  "estimated_time_mins",
  "is_active",
];

export const updateAddon = async ({ addonId, data }) => {
  const set = {};
  for (const key of ADDON_EDITABLE) {
    if (data[key] !== undefined) set[key] = data[key];
  }

  if (!Object.keys(set).length) throw fail(400, "Nothing to update");

  if (set.name !== undefined) {
    set.slug = toSlug(set.name);
    if (!set.slug)
      throw fail(400, "Name must contain letters or numbers in English");
  }

  let addon;
  try {
    addon = await HaircutAddon.findByIdAndUpdate(
      addonId,
      { $set: set },
      { returnDocument: "after", runValidators: true },
    )
      .select(
        "name slug estimated_time_mins is_active created_at updated_at +artist_payout_paise",
      )
      .lean();
  } catch (err) {
    if (err.code === 11000)
      throw fail(409, "An add-on with this name already exists");
    if (err.name === "ValidationError")
      throw fail(
        400,
        Object.values(err.errors)
          .map((e) => e.message)
          .join(", "),
      );
    if (err.name === "CastError") throw fail(400, "Invalid value");
    throw err;
  }
  if (!addon) throw fail(404, "Add-on not found");

  return addon;
};
