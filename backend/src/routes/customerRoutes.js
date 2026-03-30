const express = require("express");
const asyncHandler = require("../utils/asyncHandler");
const { signupCustomer, loginCustomer, getCustomerOrders } = require("../controllers/customerController");

const router = express.Router();

router.post("/signup", asyncHandler(signupCustomer));
router.post("/login", asyncHandler(loginCustomer));
router.get("/:customerId/orders", asyncHandler(getCustomerOrders));

module.exports = router;
