const mongoose = require("mongoose");
const Food = require("../models/Food");
const Order = require("../models/Order");

const ALLOWED_CATEGORIES = [
  "North Indian",
  "South Indian",
  "Indian",
  "Chinese",
  "Italian",
  "Fast Food",
  "Vegan",
  "Other"
];
const ALLOWED_DIETARY_TAGS = ["Vegan", "Vegetarian", "Gluten-Free", "High-Protein", "Dairy-Free", "Spicy"];
const GENERIC_IMAGE_FALLBACKS = new Set([
  "https://images.unsplash.com/photo-1547592166-23ac45744acd?auto=format&fit=crop&w=1600&q=80",
  "https://images.unsplash.com/photo-1512621776951-a57141f2eefd?auto=format&fit=crop&w=1600&q=80"
]);

function buildDishImageUrl(name, category) {
  const dishName = String(name || "dish").trim().toLowerCase();
  const dishCategory = String(category || "food").trim().toLowerCase();
  const query = `${dishName} ${dishCategory} food dish`;
  const signature = Array.from(query).reduce((sum, char) => sum + char.charCodeAt(0), 0) % 1000;
  return `https://source.unsplash.com/900x700/?${encodeURIComponent(query)}&sig=${signature || 1}`;
}

function resolveDishImageUrl(name, category, imageUrl) {
  const value = String(imageUrl || "").trim();
  if (!value || GENERIC_IMAGE_FALLBACKS.has(value)) {
    return buildDishImageUrl(name, category);
  }

  return value;
}

function normalizeDietaryTags(tags) {
  if (!Array.isArray(tags)) {
    return [];
  }

  const normalized = tags
    .map((item) => String(item).trim())
    .filter((item) => ALLOWED_DIETARY_TAGS.includes(item));

  return Array.from(new Set(normalized));
}

function computeAverageRating(ratings) {
  if (!Array.isArray(ratings) || ratings.length === 0) {
    return 0;
  }

  const total = ratings.reduce((sum, item) => sum + Number(item.value || 0), 0);
  return Number((total / ratings.length).toFixed(2));
}

function formatFood(food) {
  const ratings = Array.isArray(food.ratings) ? food.ratings : [];

  return {
    id: food._id.toString(),
    name: food.name,
    price: food.price,
    category: food.category,
    description: food.description,
    imageUrl: resolveDishImageUrl(food.name, food.category, food.imageUrl),
    dietaryTags: food.dietaryTags || [],
    ratings,
    ratingCount: ratings.length,
    averageRating: computeAverageRating(ratings),
    relatedItems: (food.relatedItems || []).map((item) => item.toString()),
    bestSeller: Boolean(food.bestSeller)
  };
}

async function getFoods(req, res) {
  const requestedCategory = req.query.category;
  const requestedTag = req.query.dietaryTag;
  const query = {};

  if (requestedCategory && requestedCategory !== "All" && ALLOWED_CATEGORIES.includes(requestedCategory)) {
    query.category = requestedCategory;
  }

  if (requestedTag && ALLOWED_DIETARY_TAGS.includes(requestedTag)) {
    query.dietaryTags = requestedTag;
  }

  const foods = await Food.find(query).sort({ createdAt: -1 });
  res.json(foods.map(formatFood));
}

async function addFood(req, res) {
  const { name, price, category, description, imageUrl, dietaryTags, relatedItems, bestSeller } = req.body;

  if (!name || price === undefined) {
    const error = new Error("Name and price are required");
    error.statusCode = 400;
    throw error;
  }

  const parsedPrice = Number(price);
  if (Number.isNaN(parsedPrice) || parsedPrice <= 0) {
    const error = new Error("Price must be a valid positive number");
    error.statusCode = 400;
    throw error;
  }

  const normalizedCategory = category || "Indian";
  if (!ALLOWED_CATEGORIES.includes(normalizedCategory)) {
    const error = new Error(
      "Category must be North Indian, South Indian, Indian, Chinese, Italian, Fast Food, Vegan or Other"
    );
    error.statusCode = 400;
    throw error;
  }

  const normalizedRelatedItems = Array.isArray(relatedItems)
    ? relatedItems.filter((item) => mongoose.Types.ObjectId.isValid(item))
    : [];

  const newFood = await Food.create({
    name: String(name).trim(),
    price: parsedPrice,
    category: normalizedCategory,
    description: description ? String(description).trim() : "Freshly prepared food item",
    imageUrl: resolveDishImageUrl(name, normalizedCategory, imageUrl),
    dietaryTags: normalizeDietaryTags(dietaryTags),
    relatedItems: normalizedRelatedItems,
    bestSeller: Boolean(bestSeller)
  });

  res.status(201).json(formatFood(newFood));
}

async function updateFood(req, res) {
  const { id } = req.params;
  const { name, price, category, description, imageUrl, dietaryTags, relatedItems, bestSeller } = req.body;

  if (!mongoose.Types.ObjectId.isValid(id)) {
    const error = new Error("Invalid food id");
    error.statusCode = 400;
    throw error;
  }

  const existingFood = await Food.findById(id);
  if (!existingFood) {
    const error = new Error("Food item not found");
    error.statusCode = 404;
    throw error;
  }

  if (!name || price === undefined) {
    const error = new Error("Name and price are required");
    error.statusCode = 400;
    throw error;
  }

  const parsedPrice = Number(price);
  if (Number.isNaN(parsedPrice) || parsedPrice <= 0) {
    const error = new Error("Price must be a valid positive number");
    error.statusCode = 400;
    throw error;
  }

  const normalizedCategory = category || "Indian";
  if (!ALLOWED_CATEGORIES.includes(normalizedCategory)) {
    const error = new Error(
      "Category must be North Indian, South Indian, Indian, Chinese, Italian, Fast Food, Vegan or Other"
    );
    error.statusCode = 400;
    throw error;
  }

  const normalizedRelatedItems = Array.isArray(relatedItems)
    ? relatedItems.filter((item) => mongoose.Types.ObjectId.isValid(item))
    : [];

  existingFood.name = String(name).trim();
  existingFood.price = parsedPrice;
  existingFood.category = normalizedCategory;
  existingFood.description = description ? String(description).trim() : "Freshly prepared food item";
  existingFood.imageUrl = resolveDishImageUrl(name, normalizedCategory, imageUrl);
  existingFood.dietaryTags = normalizeDietaryTags(dietaryTags);
  existingFood.relatedItems = normalizedRelatedItems;
  existingFood.bestSeller = Boolean(bestSeller);

  const savedFood = await existingFood.save();
  res.json(formatFood(savedFood));
}

async function deleteFood(req, res) {
  const { id } = req.params;

  if (!mongoose.Types.ObjectId.isValid(id)) {
    const error = new Error("Invalid food id");
    error.statusCode = 400;
    throw error;
  }

  const deletedFood = await Food.findByIdAndDelete(id);

  if (!deletedFood) {
    const error = new Error("Food item not found");
    error.statusCode = 404;
    throw error;
  }

  // Delete orders related to this food to keep data consistent.
  await Order.deleteMany({ foodId: id });

  res.json({ message: "Food item deleted successfully" });
}

module.exports = {
  getFoods,
  addFood,
  updateFood,
  deleteFood
};
