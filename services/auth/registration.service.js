import bcrypt from "bcrypt";
import artist from "../../models/artist.model.js";
import city from "../../models/city.model.js";
import area from "../../models/area.model.js";
import service from "../../models/service.model.js";

const fail = (status, message) => Object.assign(new Error(message), { status });

const registerartist = async ({
  name,
  email,    
  phone,
  password,
  service_ids,
  city_id,
  area_id,
}) => {
  const cites = await city.findOne({ _id: city_id, is_active: true });
  if (!cites) throw fail(400, "Invalid or inactive city");

  const areas = await area.findOne({ _id: area_id, city_id, is_active: true });
  if (!areas) throw fail(400, "Invalid or inactive area for the selected city");

  const serviceCount = await service.countDocuments({
    _id: { $in: service_ids },
    is_active: true,
  });
  if (serviceCount !== service_ids.length)
    throw fail(400, "One or more services are invalid or inactive");

  const exists = await artist
    .findOne({ $or: [{ email }, { phone }] })
    .select("_id");
  if (exists) throw fail(409, "Email or phone already registered");

  const password_hash = await bcrypt.hash(password, 10);

  const artists = await artist.create({
    name,
    email,
    phone,
    password : password_hash,
    service_ids,
    city_id,
    area_id,
  });

  const result = artists.toObject();
  delete result.password;
  return result;
};

export default registerartist;
