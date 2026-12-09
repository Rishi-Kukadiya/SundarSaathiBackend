import admin from "../../models/admin.model.js";


const fail = (status, message) => Object.assign(new Error(message), { status });
export const getProfile = async (adminId) => {
  const Admin = await admin
    .findById(adminId)
    .select("name email phone status")
    .lean();
  if (!Admin) throw fail(404, "Admin not found");
  return Admin;
};
