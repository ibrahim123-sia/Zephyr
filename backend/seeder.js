const mongoose = require("mongoose");
const dotenv = require("dotenv");
const Product = require("./models/Product");
const User = require("./models/User");
const Cart = require("./models/Cart");
const product = require("./data/products");

dotenv.config();

if (!process.env.SEED_ADMIN_EMAIL || !process.env.SEED_ADMIN_PASSWORD) {
  console.error("Set SEED_ADMIN_EMAIL and SEED_ADMIN_PASSWORD (a strong password) before seeding.");
  process.exit(1);
}

// connect to DB
mongoose.connect(process.env.MONGODB_URI);

const seedData = async () => {
  try {
    // clear existing data
    await Product.deleteMany();
    await User.deleteMany();
    await Cart.deleteMany();

    // create a default admin user
    const createdUser = await User.create({
      name: "Zephyr Admin",
      email: process.env.SEED_ADMIN_EMAIL,
      password: process.env.SEED_ADMIN_PASSWORD,
      role: "admin",
      isVerified: true,
    });

    const UserID = createdUser._id;

    const sampleProducts = product.map((product) => {
      return { ...product, user: UserID };
    });

    // insert the data into database
    await Product.insertMany(sampleProducts);
    console.log("Product Data seeded successfully");
    process.exit();
  } catch (error) {
    console.error("Error seeding the data", error);
    process.exit(1);
  }
};

seedData();
