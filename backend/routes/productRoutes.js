const express = require("express");
const Product = require("../models/Product");
const { protect, admin } = require("../middleware/authMiddleware");

const router = express.Router();

//@route Post /api/products
//@desc create a new product
//@access private/admin

router.post("/", protect, admin, async (req, res) => {
  try {
    const {
      name,
      description,
      price,
      discountPrice,
      countInStock,
      category,
      brand,
      volumes,
      concentration,
      collections,
      scentFamily,
      gender,
      topNotes,
      heartNotes,
      baseNotes,
      images,
      isFeatured,
      isPublished,
      tags,
      dimensions,
      weight,
      sku,
    } = req.body;

    const product = new Product({
      name,
      description,
      price,
      discountPrice,
      countInStock,
      category,
      brand,
      volumes,
      concentration,
      collections,
      scentFamily,
      gender,
      topNotes,
      heartNotes,
      baseNotes,
      images,
      isFeatured,
      isPublished,
      tags,
      dimensions,
      weight,
      sku,
      user: req.user._id, //reference to the admin user who create it
    });

    const createdProduct = await product.save();
    res.status(201).json(createdProduct);
  } catch (error) {
    console.error(error);
    res.status(500).send("server error");
  }
});

//@route PUT /api/products/:id
//@desc update exiting product
//@access private/admin

router.put("/:id", protect, admin, async (req, res) => {
  try {
    const {
      name,
      description,
      price,
      discountPrice,
      countInStock,
      category,
      brand,
      volumes,
      concentration,
      collections,
      scentFamily,
      gender,
      topNotes,
      heartNotes,
      baseNotes,
      images,
      isFeatured,
      isPublished,
      tags,
      dimensions,
      weight,
      sku,
    } = req.body;

    //find the product

    const product = await Product.findById(req.params.id);

    if (product) {
      //update product field
      product.name = name || product.name;
      product.description = description || product.description;
      product.price = price !== undefined ? price : product.price;
      product.discountPrice =
        discountPrice !== undefined ? discountPrice : product.discountPrice;
      product.countInStock =
        countInStock !== undefined ? countInStock : product.countInStock;
      product.category = category || product.category;
      product.brand = brand || product.brand;
      product.volumes = volumes || product.volumes;
      product.concentration = concentration || product.concentration;
      product.collections = collections || product.collections;
      product.scentFamily = scentFamily || product.scentFamily;
      product.gender = gender || product.gender;
      product.topNotes = topNotes || product.topNotes;
      product.heartNotes = heartNotes || product.heartNotes;
      product.baseNotes = baseNotes || product.baseNotes;
      product.images = images || product.images;
      product.isFeatured =
        isFeatured !== undefined ? isFeatured : product.isFeatured;
      product.isPublished =
        isPublished !== undefined ? isPublished : product.isPublished;
      product.tags = tags || product.tags;
      product.dimensions = dimensions || product.dimensions;
      product.weight = weight !== undefined ? weight : product.weight;
      product.sku = sku || product.sku;

      //save to the DB

      const updatedProduct = await product.save();
      res.json(updatedProduct);
    } else {
      res.status(404).json({ message: " Product Not Found" });
    }
  } catch (error) {
    console.error(error);
    res.status(500).send("Server Error");
  }
});

//@route DELETE /api/products/:id
//@desc product by id
//@access private/admin

router.delete("/:id", protect, admin, async (req, res) => {
  try {
    const product = await Product.findById(req.params.id);

    if (product) {
      //remove from db
      await product.deleteOne();
      res.json({ message: " Product Removed" });
    } else {
      res.status(404).json({ message: " Product Not Found" });
    }
  } catch (error) {
    console.error(error);
    res.status(500).send("Server Error");
  }
});

//@route GET /api/products
//@desc get all the product with optimal query filter
//@access public

router.get("/", async (req, res) => {
  try {
    const {
      collection,
      volume,
      concentration,
      gender,
      minPrice,
      maxPrice,
      sortBy,
      search,
      category,
      scentFamily,
      brand,
      limit,
    } = req.query;

    let query = {};

    //filter logic
    if (collection && collection.toLocaleLowerCase() !== "all") {
      query.collections = collection;
    }

    if (category && category.toLocaleLowerCase() !== "all") {
      query.category = category;
    }

    if (scentFamily) {
      query.scentFamily = { $in: scentFamily.split(",") };
    }

    if (brand) {
      query.brand = { $in: brand.split(",") };
    }

    if (volume) {
      query.volumes = { $in: volume.split(",") };
    }

    if (concentration) {
      query.concentration = { $in: [concentration] };
    }

    if (gender) {
      query.gender = gender;
    }
    if (minPrice || maxPrice) {
      query.price = {};
      if (minPrice) query.price.$gte = Number(minPrice);
      if (maxPrice) query.price.$lte = Number(maxPrice);
    }

    if (search) {
      query.$or = [
        {
          name: { $regex: search, $options: "i" },
        },
        {
          description: { $regex: search, $options: "i" },
        },
      ];
    }

    //sort logic
    let sort = {};
    if (sortBy) {
      switch (sortBy) {
        case "priceAsc":
          sort = { price: 1 };
          break;
        case "priceDesc":
          sort = { price: -1 };
          break;
        case "popularity":
          // No customer reviews on a demo store, so "popular" means featured first, then newest.
          sort = { isFeatured: -1, createdAt: -1 };
          break;
        default:
          break;
      }
    }

    let product = await Product.find(query)
      .sort(sort)
      .limit(Number(limit || 0));
    res.json(product);
  } catch (error) {
    console.error(error);
    res.status(500).send("Server error");
  }
});

//@route GET /api/products/best-seller
//@desc Retrieve the best seller: the first featured product (newest first)
//@access public

router.get("/best-seller", async (req, res) => {
  try {
    const bestSeller = await Product.findOne().sort({ isFeatured: -1, createdAt: -1 });

    if (bestSeller) {
      res.json(bestSeller);
    } else {
      res.status(404).json({ message: "No best-seller found" });
    }
  } catch (error) {
    console.error(error);
    res.status(500).send("Server Error");
  }
});

//@route GET /api/products/new-arrivals
//@desc Retrive latest 8 product creation date
//@access public

router.get("/new-arrivals", async (req, res) => {
  try {
    const newArrivals = await Product.find().sort({ createdAt: -1 }).limit(8);
    res.json(newArrivals);
  } catch (error) {
    console.error(error);
    res.status(500).send("Server Error");
  }
});

//@route GET /api/products/similar/:id
//@desc Retrive similar product based on current product gender and category
//@access public

router.get("/similar/:id", async (req, res) => {
  const { id } = req.params;

  try {
    const product = await Product.findById(id);

    if (!product) {
      return res.status(404).json({ message: "Product not found" });
    }

    const similarProducts = await Product.find({
      _id: { $ne: id }, //exclude the current product id
      gender: product.gender,
      category: product.category,
    }).limit(4);

    res.json(similarProducts);
  } catch (error) {
    console.error(error);
    res.status(500).json("Server error");
  }
});

//@route GET /api/products/:id
//@desc get a single product
//@access public

router.get("/:id", async (req, res) => {
  try {
    const product = await Product.findById(req.params.id);
    if (product) {
      res.json(product);
    } else {
      res.status(404).json({ message: "Product not found" });
    }
  } catch (error) {
    console.error(error);
    res.status(500).send("Server error");
  }
});

module.exports = router;
