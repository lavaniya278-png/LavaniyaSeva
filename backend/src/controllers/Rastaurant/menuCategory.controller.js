import MenuCategory from "../../models/Restaurant/menuCategory.model.js";
import MenuItem from "../../models/Restaurant/menuItem.model.js";
import Restaurant from "../../models/Restaurant/restaurant.model.js";

/* CREATE CATEGORY */
export const createCategory = async (req, res) => {
  try {
     const { restaurantId, name } = req.body;

    if (!restaurantId || !name) {
    return res.status(400).json({ message: "restaurantId and name are required" });
  }

  // 🔒 OWNER CHECK
  const restaurant = await Restaurant.findOne({
    _id: restaurantId,
    ownerId: req.userDoc._id,
  });

    if (!restaurant) {
    return res.status(403).json({
      success: false,
      message: "Unauthorized restaurant access",
    });
  }


    const exists = await MenuCategory.findOne({
      restaurantId,
      name: name.trim(),
      isActive: true,
    });

    if (exists) {
      return res.status(409).json({ message: "Category already exists" });
    }

    const category = await MenuCategory.create({
      restaurantId,
      name: name.trim(),
    });

    res.status(201).json({ success: true, data: category });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

/* GET CATEGORIES */
export const getCategories = async (req, res) => {
  const { restaurantId } = req.query;

  if (!restaurantId) {
    return res.status(400).json({ message: "restaurantId required" });
  }

  const categories = await MenuCategory.find({
    restaurantId,
    isActive: true,
  }).sort({ order: 1 });

  res.json({ success: true, data: categories });
};

/* UPDATE CATEGORY */
export const updateCategory = async (req, res) => {
  const updated = await MenuCategory.findByIdAndUpdate(
    req.params.id,
    req.body,
    { new: true }
  );

  res.json({ success: true, data: updated });
};

/* DELETE CATEGORY (SOFT + ITEM DISABLE) */
export const deleteCategory = async (req, res) => {
  const category = await MenuCategory.findById(req.params.id);

  if (!category) {
    return res.status(404).json({ message: "Category not found" });
  }

  category.isActive = false;
  await category.save();

  await MenuItem.updateMany(
    { categoryId: category._id },
    { isAvailable: false }
  );

  res.json({ success: true, message: "Category deleted" });
};
