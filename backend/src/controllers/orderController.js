const mongoose = require("mongoose");
const Food = require("../models/Food");
const Order = require("../models/Order");
const Customer = require("../models/Customer");

const ORDER_STATUSES = ["pending", "confirmed", "cooking", "out-for-delivery", "delivered", "cancelled"];

function getObjectIdString(value) {
  if (!value) {
    return "";
  }

  if (typeof value === "string") {
    return value;
  }

  if (value._id) {
    return value._id.toString();
  }

  return value.toString();
}

function getOrderItems(order) {
  if (Array.isArray(order.items) && order.items.length > 0) {
    return order.items;
  }

  if (order.foodId) {
    return [
      {
        foodId: order.foodId,
        quantity: order.quantity || 1
      }
    ];
  }

  return [];
}

function formatOrder(order) {
  const items = getOrderItems(order).map((item) => {
    const food = item.foodId;
    const foodPrice = food && typeof food.price === "number" ? food.price : 0;
    const quantity = Number(item.quantity || 0);

    return {
      foodId: getObjectIdString(food),
      foodName: food && food.name ? food.name : "Unknown Food",
      foodPrice,
      quantity,
      totalPrice: foodPrice * quantity
    };
  });

  const totalQuantity = items.reduce((sum, item) => sum + item.quantity, 0);
  const totalPrice = items.reduce((sum, item) => sum + item.totalPrice, 0);
  const firstItem = items[0] || null;

  return {
    id: order._id.toString(),
    customerId: getObjectIdString(order.customerId),
    foodId: firstItem ? firstItem.foodId : "",
    quantity: totalQuantity,
    customerName: order.customerName,
    foodName: firstItem ? firstItem.foodName : "Unknown Food",
    foodPrice: firstItem ? firstItem.foodPrice : 0,
    totalPrice,
    itemCount: items.length,
    items,
    status: order.status || "pending",
    statusHistory: order.statusHistory || [],
    createdAt: order.createdAt
  };
}

async function getOrders(req, res) {
  const orders = await Order.find().populate("items.foodId").sort({ createdAt: -1 });
  res.json(orders.map(formatOrder));
}

async function addOrder(req, res) {
  const { foodId, quantity, customerName, customerId } = req.body;

  if (!foodId || !quantity || !customerName || !customerId) {
    const error = new Error("foodId, quantity, customerName and customerId are required");
    error.statusCode = 400;
    throw error;
  }

  if (!mongoose.Types.ObjectId.isValid(foodId)) {
    const error = new Error("Invalid food id");
    error.statusCode = 400;
    throw error;
  }

  if (!mongoose.Types.ObjectId.isValid(customerId)) {
    const error = new Error("Invalid customer id");
    error.statusCode = 400;
    throw error;
  }

  const parsedQuantity = Number(quantity);
  if (Number.isNaN(parsedQuantity) || parsedQuantity <= 0) {
    const error = new Error("Quantity must be a positive number");
    error.statusCode = 400;
    throw error;
  }

  const food = await Food.findById(foodId);
  if (!food) {
    const error = new Error("Food item does not exist");
    error.statusCode = 404;
    throw error;
  }

  const customer = await Customer.findById(customerId);
  if (!customer) {
    const error = new Error("Customer account not found");
    error.statusCode = 404;
    throw error;
  }

  const newOrder = await Order.create({
    customerId,
    items: [{ foodId, quantity: parsedQuantity }],
    customerName: customer.name,
    status: "pending",
    statusHistory: [{ status: "pending", changedAt: new Date() }]
  });

  const savedOrder = await Order.findById(newOrder._id).populate("items.foodId");
  res.status(201).json(formatOrder(savedOrder));
}

async function addBulkOrders(req, res) {
  const { customerId, customerName, items } = req.body;

  if (!customerId || !customerName || !Array.isArray(items) || items.length === 0) {
    const error = new Error("customerId, customerName and items are required");
    error.statusCode = 400;
    throw error;
  }

  if (!mongoose.Types.ObjectId.isValid(customerId)) {
    const error = new Error("Invalid customer id");
    error.statusCode = 400;
    throw error;
  }

  const customer = await Customer.findById(customerId);
  if (!customer) {
    const error = new Error("Customer account not found");
    error.statusCode = 404;
    throw error;
  }

  const quantityByFoodId = new Map();

  for (const item of items) {
    const { foodId, quantity } = item;

    if (!foodId || quantity === undefined) {
      const error = new Error("Each item must have foodId and quantity");
      error.statusCode = 400;
      throw error;
    }

    if (!mongoose.Types.ObjectId.isValid(foodId)) {
      const error = new Error("Invalid food id in cart item");
      error.statusCode = 400;
      throw error;
    }

    const parsedQuantity = Number(quantity);
    if (Number.isNaN(parsedQuantity) || parsedQuantity <= 0) {
      const error = new Error("Quantity must be a positive number");
      error.statusCode = 400;
      throw error;
    }

    const food = await Food.findById(foodId);
    if (!food) {
      const error = new Error("One or more food items do not exist");
      error.statusCode = 404;
      throw error;
    }

    const currentQuantity = quantityByFoodId.get(foodId) || 0;
    quantityByFoodId.set(foodId, currentQuantity + parsedQuantity);
  }

  const preparedItems = Array.from(quantityByFoodId.entries()).map(([foodId, quantity]) => ({
    foodId,
    quantity
  }));

  const insertedOrder = await Order.create({
    customerId,
    items: preparedItems,
    customerName: customer.name,
    status: "pending",
    statusHistory: [{ status: "pending", changedAt: new Date() }]
  });

  const savedOrder = await Order.findById(insertedOrder._id).populate("items.foodId");
  const formattedOrder = formatOrder(savedOrder);

  res.status(201).json({
    message: "Order placed successfully",
    count: preparedItems.length,
    orders: [formattedOrder]
  });
}

async function updateOrderStatus(req, res) {
  const { id } = req.params;
  const { status } = req.body;

  if (!mongoose.Types.ObjectId.isValid(id)) {
    const error = new Error("Invalid order id");
    error.statusCode = 400;
    throw error;
  }

  if (!ORDER_STATUSES.includes(status)) {
    const error = new Error("Invalid status. Use pending, confirmed, cooking, out-for-delivery, delivered or cancelled");
    error.statusCode = 400;
    throw error;
  }

  const order = await Order.findById(id);

  if (!order) {
    const error = new Error("Order not found");
    error.statusCode = 404;
    throw error;
  }

  if (!Array.isArray(order.items) || order.items.length === 0) {
    const normalizedItems = getOrderItems(order).map((item) => ({
      foodId: getObjectIdString(item.foodId),
      quantity: Number(item.quantity || 0)
    })).filter((item) => mongoose.Types.ObjectId.isValid(item.foodId) && item.quantity > 0);

    if (normalizedItems.length > 0) {
      order.items = normalizedItems;
    }
  }

  if (order.status !== status) {
    order.status = status;
    order.statusHistory.push({ status, changedAt: new Date() });
  }

  await order.save();
  const savedOrder = await Order.findById(order._id).populate("items.foodId");
  res.json(formatOrder(savedOrder));
}

async function deleteOrder(req, res) {
  const { id } = req.params;

  if (!mongoose.Types.ObjectId.isValid(id)) {
    const error = new Error("Invalid order id");
    error.statusCode = 400;
    throw error;
  }

  const deletedOrder = await Order.findByIdAndDelete(id);

  if (!deletedOrder) {
    const error = new Error("Order not found");
    error.statusCode = 404;
    throw error;
  }

  res.json({ message: "Order deleted successfully" });
}

module.exports = {
  getOrders,
  addOrder,
  addBulkOrders,
  deleteOrder,
  updateOrderStatus
};
