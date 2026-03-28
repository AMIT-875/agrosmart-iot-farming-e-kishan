const mongoose = require("mongoose");

const cropSchema = new mongoose.Schema({
  farmerId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Farmer",
    required: true
  },
  cropName: {
    type: String,
    required: true,
    trim: true
  },
  soilType: {
    type: String,
    required: true,
    trim: true
  },
  moistureLevel: {
    type: Number,
    required: true,
    min: 0,
    max: 100
  },
  irrigationStatus: {
    type: String,
    enum: ["ON", "OFF", "SCHEDULED"],
    default: "OFF"
  },
  createdAt: {
    type: Date,
    default: Date.now
  }
});

module.exports = mongoose.model("Crop", cropSchema);
