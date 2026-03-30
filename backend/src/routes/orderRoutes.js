const express = require("express");
const asyncHandler = require("../utils/asyncHandler");
const {
	getOrders,
	addOrder,
	addBulkOrders,
	deleteOrder,
	updateOrderStatus
} = require("../controllers/orderController");

const router = express.Router();

router.get("/", asyncHandler(getOrders));
router.post("/", asyncHandler(addOrder));
router.post("/bulk", asyncHandler(addBulkOrders));
router.patch("/:id/status", asyncHandler(updateOrderStatus));
router.delete("/:id", asyncHandler(deleteOrder));

module.exports = router;
