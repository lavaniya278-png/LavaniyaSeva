import MenuItem from "../../models/Restaurant/menuItem.model.js";
import Restaurant from "../../models/Restaurant/restaurant.model.js";
import imagekit from "../../utils/imagekit.js";

/* IMAGE UPLOAD */
export const uploadMenuItemImage = async (req, res) => {
  try {
    const { file, fileName } = req.body;

    if (!file || !fileName) {
      return res.status(400).json({ message: "file & fileName required" });
    }

    const uploaded = await imagekit.upload({
      file,
      fileName,
      folder: "/menu-items/",
    });

    return res.json({
      success: true,
      url: uploaded.url,
      fileId: uploaded.fileId,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

/* CREATE ITEM */
export const createMenuItem = async (req, res) => {
   const { restaurantId, categoryId, name, price } = req.body;
   
  if (!restaurantId || !categoryId || !name || !price) {
    return res.status(400).json({
      message: "restaurantId, categoryId, name & price are required",
    });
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

  const item = await MenuItem.create(req.body);

  res.status(201).json({ success: true, data: item });
};

/* GET ITEMS */
export const getMenuItems = async (req, res) => {
  const { restaurantId, categoryId } = req.query;

  const items = await MenuItem.find({
    restaurantId,
    categoryId,
  }).sort({ createdAt: -1 });

  res.json({ success: true, data: items });
};

/* UPDATE ITEM (DELETE REMOVED IMAGE) */
export const updateMenuItem = async (req, res) => {
  const { image, ...other } = req.body;

  const item = await MenuItem.findById(req.params.id);
  if (!item) return res.status(404).json({ message: "Item not found" });

  if (
    item.image?.fileId &&
    (!image || image.fileId !== item.image.fileId)
  ) {
    await imagekit.deleteFile(item.image.fileId);
  }

  const updated = await MenuItem.findByIdAndUpdate(
    req.params.id,
    { ...other, image },
    { new: true }
  );

  res.json({ success: true, data: updated });
};

/* DELETE ITEM (DELETE IMAGE) */
export const deleteMenuItem = async (req, res) => {
  const item = await MenuItem.findById(req.params.id);

  if (!item) return res.status(404).json({ message: "Item not found" });

  if (item.image?.fileId) {
    await imagekit.deleteFile(item.image.fileId);
  }

  await item.deleteOne();
  res.json({ success: true, message: "Item deleted" });
};
