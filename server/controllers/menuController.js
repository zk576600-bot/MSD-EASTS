const mongoose = require('mongoose');
const MenuItem = require('../models/MenuItem');

const formatItem = (doc) => ({
  id: doc._id,
  _id: doc._id,
  name: doc.name,
  description: doc.description,
  price: doc.price,
  category: doc.category,
  image: doc.image,
  photoKey: doc.photoKey,
  extraCategories: doc.extraCategories || [],
  rating: doc.rating || '4.8',
  isSpecial: doc.isSpecial,
  isAvailable: doc.isAvailable,
  createdAt: doc.createdAt,
  updatedAt: doc.updatedAt,
});

exports.getMenu = async (req, res, next) => {
  try {
    const { category, search } = req.query;
    const filter = {};
    if (category && category !== 'All' && category !== 'All Food') {
      filter.$or = [{ category }, { extraCategories: category }];
    }
    if (search && search.trim()) {
      filter.name = { $regex: search.trim(), $options: 'i' };
    }
    const items = await MenuItem.find(filter).sort({ createdAt: 1 });
    return res.status(200).json(items.map(formatItem));
  } catch (err) {
    next(err);
  }
};

exports.getMenuItemById = async (req, res, next) => {
  try {
    const { id } = req.params;
    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({ message: 'Invalid menu item id' });
    }
    const item = await MenuItem.findById(id);
    if (!item) {
      return res.status(404).json({ message: 'Menu item not found' });
    }
    return res.status(200).json(formatItem(item));
  } catch (err) {
    next(err);
  }
};

exports.createMenuItem = async (req, res, next) => {
  try {
    const { name, description, price, category, image, photoKey, extraCategories, rating, isSpecial, isAvailable } =
      req.body;
    if (!name || !String(name).trim() || !category || !String(category).trim()) {
      return res.status(400).json({ message: 'Name and category are required' });
    }
    const numPrice = Number(price);
    if (price === undefined || price === null || !Number.isFinite(numPrice) || numPrice < 0) {
      return res.status(400).json({ message: 'Price must be a non-negative number' });
    }

    const created = await MenuItem.create({
      name: String(name).trim(),
      description: description ? String(description).trim() : 'Chef specialty dish',
      price: numPrice,
      category: String(category).trim(),
      image: image || '🍽️',
      photoKey: photoKey || '',
      extraCategories: Array.isArray(extraCategories) ? extraCategories : [],
      rating: rating || '4.8',
      isSpecial: Boolean(isSpecial),
      isAvailable: isAvailable === undefined ? true : Boolean(isAvailable),
    });
    return res.status(201).json(formatItem(created));
  } catch (err) {
    next(err);
  }
};

exports.updateMenuItem = async (req, res, next) => {
  try {
    const { id } = req.params;
    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({ message: 'Invalid menu item id' });
    }
    const allowed = [
      'name',
      'description',
      'price',
      'category',
      'image',
      'photoKey',
      'extraCategories',
      'rating',
      'isSpecial',
      'isAvailable',
    ];
    const updates = {};
    for (const key of allowed) {
      if (req.body[key] !== undefined) updates[key] = req.body[key];
    }
    if (updates.name !== undefined && !String(updates.name).trim()) {
      return res.status(400).json({ message: 'Dish name cannot be empty' });
    }
    if (updates.category !== undefined && !String(updates.category).trim()) {
      return res.status(400).json({ message: 'Category cannot be empty' });
    }
    if (updates.price !== undefined) {
      const numPrice = Number(updates.price);
      if (!Number.isFinite(numPrice) || numPrice < 0) {
        return res.status(400).json({ message: 'Price must be a non-negative number' });
      }
      updates.price = numPrice;
    }

    const updated = await MenuItem.findByIdAndUpdate(id, updates, { new: true, runValidators: true });
    if (!updated) {
      return res.status(404).json({ message: 'Menu item not found' });
    }
    return res.status(200).json(formatItem(updated));
  } catch (err) {
    next(err);
  }
};

exports.deleteMenuItem = async (req, res, next) => {
  try {
    const { id } = req.params;
    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({ message: 'Invalid menu item id' });
    }
    const deleted = await MenuItem.findByIdAndDelete(id);
    if (!deleted) {
      return res.status(404).json({ message: 'Menu item not found' });
    }
    return res.status(200).json({ message: 'Menu item deleted', id: deleted._id });
  } catch (err) {
    next(err);
  }
};
