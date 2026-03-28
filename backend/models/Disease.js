const mongoose = require("mongoose");

const diseaseSchema = new mongoose.Schema(
  {
    diseaseId: {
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
    category: {
      type: String,
      required: true,
      enum: ["Fungus", "Bacteria", "Virus", "Insect"]
    },
    symptoms: {
      type: [String],
      default: []
    },
    treatment: {
      type: [String],
      default: []
    },
    medicine: {
      type: [String],
      default: []
    },
    image: {
      type: String,
      trim: true
    },
    expertName: {
      type: String,
      trim: true
    },
    expertImage: {
      type: String,
      trim: true
    },
    prevention: {
      type: String,
      trim: true
    },
    affectedRegions: {
      type: [String],
      default: []
    }
  },
  { timestamps: true }
);

module.exports = mongoose.model("Disease", diseaseSchema, "disease_catalog");
