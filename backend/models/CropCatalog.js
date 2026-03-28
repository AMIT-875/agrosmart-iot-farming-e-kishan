const mongoose = require("mongoose");

const cropCatalogSchema = new mongoose.Schema(
  {
    cropId: {
      type: String,
      required: true,
      unique: true,
      trim: true
    },
    name: {
      type: String,
      required: true,
      trim: true
    },
    type: {
      type: String,
      required: true,
      enum: ["fruit", "vegetable", "flower"]
    },
    image: {
      type: String,
      trim: true
    },
    season: {
      type: String,
      trim: true
    },
    tips: {
      type: [String],
      default: []
    },
    yieldEstimate: {
      type: String,
      trim: true
    },
    growthTimeline: {
      type: String,
      trim: true
    }
  },
  { timestamps: true }
);

module.exports = mongoose.model("CropCatalog", cropCatalogSchema, "crop_catalog");
