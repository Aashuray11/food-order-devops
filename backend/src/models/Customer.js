const mongoose = require("mongoose");

const customerSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, "Customer name is required"],
      trim: true
    },
    normalizedName: {
      type: String,
      required: true,
      unique: true,
      index: true
    },
    passwordHash: {
      type: String,
      required: [true, "Password hash is required"]
    }
  },
  { timestamps: true }
);

module.exports = mongoose.model("Customer", customerSchema);
