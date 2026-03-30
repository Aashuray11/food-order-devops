const mongoose = require("mongoose");

const ORDER_STATUSES = ["pending", "confirmed", "cooking", "out-for-delivery", "delivered", "cancelled"];

const orderItemSchema = new mongoose.Schema(
  {
    foodId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Food",
      required: [true, "Food id is required"]
    },
    quantity: {
      type: Number,
      required: [true, "Quantity is required"],
      min: [1, "Quantity must be at least 1"]
    }
  },
  { _id: false }
);

const statusHistorySchema = new mongoose.Schema(
  {
    status: {
      type: String,
      enum: ORDER_STATUSES,
      required: true
    },
    changedAt: {
      type: Date,
      default: Date.now
    }
  },
  { _id: false }
);

const orderSchema = new mongoose.Schema(
  {
    customerId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Customer",
      required: [true, "Customer id is required"]
    },
    items: {
      type: [orderItemSchema],
      required: [true, "Order items are required"],
      validate: {
        validator: (value) => Array.isArray(value) && value.length > 0,
        message: "At least one order item is required"
      }
    },
    customerName: {
      type: String,
      required: [true, "Customer name is required"],
      trim: true
    },
    status: {
      type: String,
      enum: ORDER_STATUSES,
      default: "pending"
    },
    statusHistory: {
      type: [statusHistorySchema],
      default: [{ status: "pending", changedAt: new Date() }]
    }
  },
  { timestamps: true }
);

module.exports = mongoose.model("Order", orderSchema);
