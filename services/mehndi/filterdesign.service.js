import MehndiDesign from "../../models/mehndi/price.model.js";
import MehndiAttribute from "../../models/mehndi/attributes.model.js";
const PAGE_SIZE = 20;
const escapeRegex = (text) => text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

const SORTS = {
  newest: { created_at: -1, _id: -1 },
  oldest: { created_at: 1, _id: 1 },
  popular: { likes_count: -1, _id: -1 },
};

export const listDesigns = async ({
  page,
  search,
  status,
  style,
  coverage,
  application_area,
  occasion,
  motif,
  complexity,
  sort,
}) => {
  const filter = {};

  if (status === "active") filter.is_active = true;
  if (status === "hidden") filter.is_active = false;

  if (style) filter.style = style;
  if (coverage) filter.coverage = coverage;
  if (application_area) filter.application_area = application_area;
  if (complexity) filter.complexity = complexity;
  if (occasion) filter.occasion = occasion; // matches when the list contains it
  if (motif) filter.motifs = motif;
  if (search) filter.title = { $regex: escapeRegex(search), $options: "i" };

  const [designs, total] = await Promise.all([
    MehndiDesign.find(filter)
      .select(
        "title description images style coverage application_area occasion motifs complexity estimated_time_mins likes_count is_active created_at +artist_payout_paise",
      )
      .sort(SORTS[sort])
      .skip((page - 1) * PAGE_SIZE)
      .limit(PAGE_SIZE)
      .lean(),
    MehndiDesign.countDocuments(filter),
  ]);

  const items = designs.map((d) => ({
    _id: d._id,
    title: d.title,
    description : d.description , 
    cover_image: d.images,
    style: d.style,
    coverage: d.coverage,
    application_area: d.application_area,
    occasion: d.occasion,
    motifs: d.motifs,
    complexity: d.complexity,
    estimated_time_mins: d.estimated_time_mins,
    artist_payout_paise: d.artist_payout_paise,
    likes_count: d.likes_count,
    is_active: d.is_active,
    created_at: d.created_at,
  }));

  return {
    items,
    page,
    pageSize: PAGE_SIZE,
    total,
    totalPages: Math.ceil(total / PAGE_SIZE),
  };
};

export const listAttributes = async ({ type, status }) => {
  const filter = {};
  if (type) filter.type = type;
  if (status === "active") filter.is_active = true;
  if (status === "hidden") filter.is_active = false;

  const rows = await MehndiAttribute.find(filter)
    .select("type slug label is_active")
    .collation({ locale: "en", strength: 2 })
    .sort({ label: 1 })
    .limit(2000)
    .lean();

  const grouped = { style: [], occasion: [], motif: [], coverage: [] };
  for (const row of rows) {
    grouped[row.type].push({
      _id: row._id,
      slug: row.slug,
      label: row.label,
      is_active: row.is_active,
    });
  }

  return grouped;
};
