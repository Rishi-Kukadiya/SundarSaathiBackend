import FacialService from "../../models/facial/facial.model.js";
import { assertAllowedImageHosts } from "../../utils/imageHost.js";
import { toSlug } from "../../utils/slug.js";
import { fail } from "../../utils/httpErrors.js";

const PAGE_SIZE = 20;
const escapeRegex = (text) => text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

const SORTS = {
  newest: { created_at: -1, _id: -1 },
  oldest: { created_at: 1, _id: 1 },
};

const FACIAL_ADMIN_FIELDS =
  "_id name slug description images duration_mins base_price is_active created_by created_at updated_at";

const formatFacialService = (doc) => ({
  _id: doc._id,
  name: doc.name,
  slug: doc.slug,
  description: doc.description ?? "",
  images: Array.isArray(doc.images) ? doc.images : [],
  duration_mins: doc.duration_mins,
  base_price: doc.base_price,
  is_active: doc.is_active,
  created_by: doc.created_by,
  created_at: doc.created_at,
  updated_at: doc.updated_at,
});

const handlePersistenceError = (err) => {
  if (err.code === 11000) {
    throw fail(409, "A facial service with this slug already exists");
  }
  if (err.name === "ValidationError") {
    throw fail(
      400,
      Object.values(err.errors)
        .map((e) => e.message)
        .join(", "),
    );
  }
  if (err.name === "CastError") {
    throw fail(400, "Invalid value");
  }
  throw err;
};

export const createFacialService = async ({ data, adminId }) => {
  assertAllowedImageHosts(data.images);

  const slug = data.slug ? toSlug(data.slug) : toSlug(data.name);
  if (!slug) {
    throw fail(400, "Name must contain letters or numbers in English");
  }

  try {
    const created = await FacialService.create({
      name: data.name,
      slug,
      description: data.description ?? "",
      images: data.images,
      duration_mins: data.duration_mins,
      base_price: data.base_price,
      is_active: true,
      created_by: adminId,
    });
    return formatFacialService(created.toObject());
  } catch (err) {
    handlePersistenceError(err);
  }
};

export const listFacialServices = async ({
  page = 1,
  search = "",
  status = "all",
  sort = "newest",
} = {}) => {
  const filter = {};

  if (status === "active") filter.is_active = true;
  if (status === "hidden") filter.is_active = false;

  if (search) {
    const safeRegex = new RegExp(escapeRegex(search), "i");
    filter.$or = [
      { name: safeRegex },
      { description: safeRegex },
      { slug: safeRegex },
    ];
  }

  const sortOrder = SORTS[sort] || SORTS.newest;

  const [services, total] = await Promise.all([
    FacialService.find(filter)
      .select(FACIAL_ADMIN_FIELDS)
      .sort(sortOrder)
      .skip((page - 1) * PAGE_SIZE)
      .limit(PAGE_SIZE)
      .lean(),
    FacialService.countDocuments(filter),
  ]);

  return {
    items: services.map(formatFacialService),
    page,
    pageSize: PAGE_SIZE,
    total,
    totalPages: Math.ceil(total / PAGE_SIZE),
  };
};

const EDITABLE_FIELDS = ["name", "description", "images", "duration_mins", "base_price"];

export const updateFacialService = async ({ facialId, data }) => {
  const set = {};
  for (const field of EDITABLE_FIELDS) {
    if (data[field] !== undefined) set[field] = data[field];
  }

  if (set.images !== undefined) {
    assertAllowedImageHosts(set.images);
  }

  if (data.slug !== undefined) {
    const normalizedSlug = toSlug(data.slug);
    if (!normalizedSlug) {
      throw fail(400, "Slug must contain letters or numbers in English");
    }
    set.slug = normalizedSlug;
  } else if (set.name !== undefined) {
    const generatedSlug = toSlug(set.name);
    if (!generatedSlug) {
      throw fail(400, "Name must contain letters or numbers in English");
    }
    set.slug = generatedSlug;
  }

  if (!Object.keys(set).length) {
    throw fail(400, "Nothing to update");
  }

  let updated;
  try {
    updated = await FacialService.findByIdAndUpdate(
      facialId,
      { $set: set },
      { returnDocument: "after", runValidators: true },
    )
      .select(FACIAL_ADMIN_FIELDS)
      .lean();
  } catch (err) {
    handlePersistenceError(err);
  }

  if (!updated) throw fail(404, "Facial service not found");

  return formatFacialService(updated);
};

export const updateFacialServiceStatus = async ({ facialId, isActive }) => {
  const updated = await FacialService.findByIdAndUpdate(
    facialId,
    { $set: { is_active: isActive } },
    { returnDocument: "after" },
  )
    .select("_id name slug is_active updated_at")
    .lean();

  if (!updated) throw fail(404, "Facial service not found");

  return {
    _id: updated._id,
    name: updated.name,
    slug: updated.slug,
    is_active: updated.is_active,
    updated_at: updated.updated_at,
  };
};

export const deleteFacialService = async ({ facialId }) => {
  const removed = await FacialService.findOneAndDelete({
    _id: facialId,
    is_active: false,
  })
    .select("_id")
    .lean();

  if (!removed) {
    const exists = await FacialService.exists({ _id: facialId });
    if (!exists) throw fail(404, "Facial service not found");
    throw fail(409, "Hide the facial service before deleting it");
  }

  return { _id: removed._id, deleted: true };
};
