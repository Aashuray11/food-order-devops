const express = require("express");
const cors = require("cors");
const foodRoutes = require("./routes/foodRoutes");
const orderRoutes = require("./routes/orderRoutes");
const customerRoutes = require("./routes/customerRoutes");
const { notFoundHandler, errorHandler } = require("./middleware/errorHandler");

const app = express();

app.use(cors());
app.use(express.json());

app.get("/", (req, res) => {
  res.json({ message: "Food Order Management Backend is running" });
});

app.get("/health", (req, res) => {
  res.json({ status: "ok" });
});

app.use("/foods", foodRoutes);
app.use("/orders", orderRoutes);
app.use("/customers", customerRoutes);

app.use(notFoundHandler);
app.use(errorHandler);

module.exports = app;
