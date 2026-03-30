const express = require("express");
const asyncHandler = require("../utils/asyncHandler");
const { getFoods, addFood, updateFood, deleteFood } = require("../controllers/foodController");

const router = express.Router();

router.get("/", asyncHandler(getFoods));
router.post("/", asyncHandler(addFood));
router.patch("/:id", asyncHandler(updateFood));
router.delete("/:id", asyncHandler(deleteFood));

module.exports = router;
