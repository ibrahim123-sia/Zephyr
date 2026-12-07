// Replace the store's admin login without touching products or orders.
// Usage: ADMIN_EMAIL=... ADMIN_PASSWORD=... node scripts/setAdmin.js
// (MONGODB_URI comes from the environment or backend/.env.)
const path = require("path");
require("dotenv").config({ path: path.join(__dirname, "..", ".env") });
const mongoose = require("mongoose");
const User = require("../models/User");

const { ADMIN_EMAIL, ADMIN_PASSWORD, MONGODB_URI } = process.env;

async function main() {
  if (!ADMIN_EMAIL || !ADMIN_PASSWORD || ADMIN_PASSWORD.length < 16) {
    throw new Error("Set ADMIN_EMAIL and a strong ADMIN_PASSWORD (16+ characters).");
  }
  await mongoose.connect(MONGODB_URI, { serverSelectionTimeoutMS: 12000 });

  const admins = await User.find({ role: "admin" });
  let admin = admins.find((u) => u.email === ADMIN_EMAIL) || admins[0];
  if (!admin) {
    admin = new User({ name: "Store Admin", role: "admin" });
  }
  admin.email = ADMIN_EMAIL;
  admin.password = ADMIN_PASSWORD; // hashed by the model's pre-save hook
  admin.isVerified = true;
  await admin.save();

  // Any other admin accounts (e.g. old seed accounts) lose admin rights.
  const demoted = await User.updateMany(
    { role: "admin", _id: { $ne: admin._id } },
    { $set: { role: "customer" } }
  );
  console.log(`Admin account set. Other admins demoted: ${demoted.modifiedCount}`);
  await mongoose.disconnect();
}

main().catch((error) => {
  console.error(error.message);
  process.exit(1);
});
