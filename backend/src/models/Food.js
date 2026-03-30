const mongoose = require("mongoose");

const ratingSchema = new mongoose.Schema(
  {
    value: {
      type: Number,
      min: 1,
      max: 5,
      required: true
    },
    comment: {
      type: String,
      trim: true,
      default: ""
    },
    reviewerName: {
      type: String,
      trim: true,
      default: "Guest"
    }
  },
  { timestamps: true, _id: false }
);

const foodSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, "Food name is required"],
      trim: true
    },
    price: {
      type: Number,
      required: [true, "Food price is required"],
      min: [1, "Price must be at least 1"]
    },
    category: {
      type: String,
      enum: [
        "North Indian",
        "South Indian",
        "Indian",
        "Chinese",
        "Italian",
        "Fast Food",
        "Vegan",
        "Other"
      ],
      default: "Indian"
    },
    description: {
      type: String,
      trim: true,
      default: "Freshly prepared food item"
    },
    imageUrl: {
      type: String,
      trim: true,
      default: "https://images.unsplash.com/photo-1547592166-23ac45744acd?auto=format&fit=crop&w=1600&q=80"
    },
    dietaryTags: {
      type: [String],
      enum: ["Vegan", "Vegetarian", "Gluten-Free", "High-Protein", "Dairy-Free", "Spicy"],
      default: []
    },
    ratings: {
      type: [ratingSchema],
      default: []
    },
    relatedItems: {
      type: [
        {
          type: mongoose.Schema.Types.ObjectId,
          ref: "Food"
        }
      ],
      default: []
    },
    bestSeller: {
      type: Boolean,
      default: false
    }
  },
  { timestamps: true }
);

foodSchema.virtual("averageRating").get(function averageRating() {
  if (!Array.isArray(this.ratings) || this.ratings.length === 0) {
    return 0;
  }

  const total = this.ratings.reduce((sum, item) => sum + Number(item.value || 0), 0);
  return Number((total / this.ratings.length).toFixed(2));
});

foodSchema.set("toJSON", { virtuals: true });
foodSchema.set("toObject", { virtuals: true });

module.exports = mongoose.model("Food", foodSchema);
