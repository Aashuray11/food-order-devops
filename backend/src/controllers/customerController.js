const mongoose = require("mongoose");
const crypto = require("crypto");
const Customer = require("../models/Customer");
const Order = require("../models/Order");

function normalizeCustomerName(name) {
  return String(name).trim().toLowerCase();
}

function formatCustomer(customer) {
  return {
    id: customer._id.toString(),
    name: customer.name
  };
}

function createPasswordHash(password) {
  return crypto.createHash("sha256").update(String(password)).digest("hex");
}

function validatePassword(password) {
  if (!password || typeof password !== "string" || password.trim().length < 6) {
    const error = new Error("Password must be at least 6 characters");
    error.statusCode = 400;
    throw error;
  }
}

async function signupCustomer(req, res) {
  const { name, password } = req.body;

  if (!name || !String(name).trim()) {
    const error = new Error("Customer name is required");
    error.statusCode = 400;
    throw error;
  }

  validatePassword(password);

  const cleanName = String(name).trim();
  const normalizedName = normalizeCustomerName(cleanName);
  const passwordHash = createPasswordHash(password);

  const existingCustomer = await Customer.findOne({ normalizedName });
  if (existingCustomer && existingCustomer.passwordHash) {
    const error = new Error("Account already exists. Please login.");
    error.statusCode = 409;
    throw error;
  }

  let customer;

  if (existingCustomer && !existingCustomer.passwordHash) {
    existingCustomer.passwordHash = passwordHash;
    existingCustomer.name = cleanName;
    customer = await existingCustomer.save();
  } else {
    customer = await Customer.create({
      name: cleanName,
      normalizedName,
      passwordHash
    });
  }

  res.status(201).json(formatCustomer(customer));
}

async function loginCustomer(req, res) {
  const { name, password } = req.body;

  if (!name || !String(name).trim()) {
    const error = new Error("Customer name is required");
    error.statusCode = 400;
    throw error;
  }

  validatePassword(password);

  const cleanName = String(name).trim();
  const normalizedName = normalizeCustomerName(cleanName);

  const customer = await Customer.findOne({ normalizedName });

  if (!customer) {
    const error = new Error("Account not found. Please sign up first.");
    error.statusCode = 404;
    throw error;
  }

  if (!customer.passwordHash) {
    const error = new Error("This account needs a password. Please sign up again to secure it.");
    error.statusCode = 400;
    throw error;
  }

  const passwordHash = createPasswordHash(password);
  if (customer.passwordHash !== passwordHash) {
    const error = new Error("Invalid credentials");
    error.statusCode = 401;
    throw error;
  }

  res.json(formatCustomer(customer));
}

async function getCustomerOrders(req, res) {
  const { customerId } = req.params;

  if (!mongoose.Types.ObjectId.isValid(customerId)) {
    const error = new Error("Invalid customer id");
    error.statusCode = 400;
    throw error;
  }

  const orders = await Order.find({ customerId })
    .populate("items.foodId")
    .sort({ createdAt: -1 });

  const formatted = orders.map((order) => {
    const orderItems = Array.isArray(order.items) && order.items.length > 0
      ? order.items
      : order.foodId
        ? [{ foodId: order.foodId, quantity: order.quantity || 1 }]
        : [];

    const items = orderItems.map((item) => {
      const food = item.foodId;
      const foodPrice = food && typeof food.price === "number" ? food.price : 0;
      const quantity = Number(item.quantity || 0);

      return {
        foodId: food ? food._id.toString() : "",
        foodName: food ? food.name : "Unknown Food",
        quantity,
        foodPrice,
        totalPrice: foodPrice * quantity
      };
    });

    const totalPrice = items.reduce((sum, item) => sum + item.totalPrice, 0);
    const totalQuantity = items.reduce((sum, item) => sum + item.quantity, 0);
    const firstItem = items[0] || null;

    return {
      id: order._id.toString(),
      customerId: order.customerId.toString(),
      foodId: firstItem ? firstItem.foodId : "",
      foodName: firstItem ? firstItem.foodName : "Unknown Food",
      quantity: totalQuantity,
      foodPrice: firstItem ? firstItem.foodPrice : 0,
      totalPrice,
      itemCount: items.length,
      items,
      status: order.status || "pending",
      statusHistory: order.statusHistory || [],
      createdAt: order.createdAt
    };
  });

  res.json(formatted);
}

module.exports = {
  signupCustomer,
  loginCustomer,
  getCustomerOrders
};
