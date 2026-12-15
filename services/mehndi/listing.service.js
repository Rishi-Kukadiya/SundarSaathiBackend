import MehndiDesign from "../../models/mehndi/price.model.js";
import MehndiAttribute from "../../models/mehndi/attributes.model.js";
import MehndiLike from "../../models/mehndi/likes.model.js";
import { toSlug } from "../../utils/slug.js";
import { fail } from "../../utils/httpErrors.js";

const assertAllowedImageHosts = (urls) => {
  const regex = /^https:\/\/i\.pinimg\.com\/.*\.jpg$/;
  for (const url of urls) {
    if (!regex.test(url)) {
      throw fail(400, `Image host not allowed: ${url}`);
    }
  }
};

const toEntry = (type, text) => {
  const slug = toSlug(text);
  if (!slug) throw fail(400, `Invalid ${type} value: "${text}"`);
  return { type, slug, label: text };
};

const uniqueBySlug = (entries) => [
  ...new Map(entries.map((e) => [e.slug, e])).values(),
];

export const createDesign = async ({ data, adminId }) => {
  assertAllowedImageHosts(data.images);

  const style = toEntry("style", data.style);
  const coverage = toEntry("coverage", data.coverage);
  const occasion = uniqueBySlug(
    data.occasion.map((v) => toEntry("occasion", v)),
  );
  const motifs = uniqueBySlug(data.motifs.map((v) => toEntry("motif", v)));
  const used = [style, coverage, ...occasion, ...motifs];

  const existing = await MehndiAttribute.find({
    $or: used.map(({ type, slug }) => ({ type, slug })),
  })
    .select("type slug is_active")
    .lean();

  const hidden = existing.filter((a) => !a.is_active);
  if (hidden.length) {
    throw fail(
      409,
      `These values are hidden: ${hidden.map((a) => `${a.type}:${a.slug}`).join(", ")}. Unhide them first or use another value`,
    );
  }

  let design;
  try {
    design = await MehndiDesign.create({
      title: data.title,
      description: data.description,
      images: data.images,
      style: style.slug,
      occasion: occasion.map((e) => e.slug),
      motifs: motifs.map((e) => e.slug),
      coverage: coverage.slug,
      application_area: data.application_area,
      complexity: data.complexity,
      estimated_time_mins: data.estimated_time_mins,
      artist_payout_paise: data.artist_payout_paise,
      created_by: adminId,
    });
  } catch (err) {
    if (err.code === 11000)
      throw fail(
        409,
        "One or more image links are already used by another design",
      );
    if (err.name === "ValidationError")
      throw fail(
        400,
        Object.values(err.errors)
          .map((e) => e.message)
          .join(", "),
      );
    throw err;
  }

  try {
    await MehndiAttribute.bulkWrite(
      used.map((a) => ({
        updateOne: {
          filter: { type: a.type, slug: a.slug },
          update: { $setOnInsert: { label: a.label, is_active: true } },
          upsert: true,
        },
      })),
    );
  } catch (err) {
    console.error("Attribute sync failed:", err.message);
  }

  return design.toObject();
};

const syncAttributes = async (entries) => {
  if (!entries.length) return;
  try {
    await MehndiAttribute.bulkWrite(
      entries.map((a) => ({
        updateOne: {
          filter: { type: a.type, slug: a.slug },
          update: { $setOnInsert: { label: a.label, is_active: true } },
          upsert: true,
        },
      })),
    );
  } catch (err) {
    console.error("Attribute sync failed:", err.message);
  }
};

export const updateDesign = async ({ designId, data }) => {
  const existing = await MehndiDesign.findById(designId)
    .select("style coverage occasion motifs")
    .lean();
  if (!existing) throw fail(404, "Design not found");

  const set = {};
  const used = []; // every attribute value sent in this request, to add to the shared list
  const fresh = []; // values this design did not have before, which must not be hidden ones

  if (data.title !== undefined) set.title = data.title;
  if (data.description !== undefined) set.description = data.description;
  if (data.complexity !== undefined) set.complexity = data.complexity;
  if (data.application_area !== undefined)
    set.application_area = data.application_area;
  if (data.estimated_time_mins !== undefined)
    set.estimated_time_mins = data.estimated_time_mins;
  if (data.artist_payout_paise !== undefined)
    set.artist_payout_paise = data.artist_payout_paise;

  if (data.images !== undefined) {
    assertAllowedImageHosts(data.images);
    set.images = data.images;
  }

  if (data.style !== undefined) {
    const entry = toEntry("style", data.style);
    set.style = entry.slug;
    used.push(entry);
    if (entry.slug !== existing.style) fresh.push(entry);
  }

  if (data.coverage !== undefined) {
    const entry = toEntry("coverage", data.coverage);
    set.coverage = entry.slug;
    used.push(entry);
    if (entry.slug !== existing.coverage) fresh.push(entry);
  }

  if (data.occasion !== undefined) {
    const list = uniqueBySlug(data.occasion.map((v) => toEntry("occasion", v)));
    set.occasion = list.map((e) => e.slug);
    used.push(...list);
    fresh.push(
      ...list.filter((e) => !(existing.occasion || []).includes(e.slug)),
    );
  }

  if (data.motifs !== undefined) {
    const list = uniqueBySlug(data.motifs.map((v) => toEntry("motif", v)));
    set.motifs = list.map((e) => e.slug);
    used.push(...list);
    fresh.push(
      ...list.filter((e) => !(existing.motifs || []).includes(e.slug)),
    );
  }

  if (!Object.keys(set).length) throw fail(400, "Nothing to update");

  // only values newly added to this design can be blocked, so an existing hidden value never stops an edit
  if (fresh.length) {
    const found = await MehndiAttribute.find({
      $or: fresh.map(({ type, slug }) => ({ type, slug })),
    })
      .select("type slug is_active")
      .lean();

    const hidden = found.filter((a) => !a.is_active);
    if (hidden.length) {
      throw fail(
        409,
        `These values are hidden: ${hidden.map((a) => `${a.type}:${a.slug}`).join(", ")}. Unhide them first or use another value`,
      );
    }
  }

  let design;
  try {
    design = await MehndiDesign.findByIdAndUpdate(
      designId,
      { $set: set },
      { returnDocument: "after", runValidators: true },
    )
      .select("+artist_payout_paise")
      .lean();
  } catch (err) {
    if (err.code === 11000)
      throw fail(
        409,
        "One or more image links are already used by another design",
      );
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

  if (!design) throw fail(404, "Design not found"); // removed between the two steps

  await syncAttributes(used);

  return design;
};

export const updateDesignStatus = async ({ designId, isActive }) => {
  const design = await MehndiDesign.findByIdAndUpdate(
    designId,
    { $set: { is_active: isActive } },
    { returnDocument: "after" },
  )
    .select("is_active updated_at")
    .lean();

  if (!design) throw fail(404, "Design not found");
  return { _id: design._id, is_active: design.is_active };
};

export const deleteDesign = async ({ designId }) => {
  const removed = await MehndiDesign.findOneAndDelete({
    _id: designId,
    is_active: false,
  })
    .select("_id")
    .lean();

  if (!removed) {
    const exists = await MehndiDesign.exists({ _id: designId });
    if (!exists) throw fail(404, "Design not found");
    throw fail(409, "Hide the design before deleting it");
  }

  try {
    await MehndiLike.deleteMany({ design_id: designId });
  } catch (err) {
    console.error("Like cleanup failed:", err.message);
  }

  return { _id: removed._id, deleted: true };
};

