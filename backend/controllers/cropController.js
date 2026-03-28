const mongoose = require("mongoose");
const fs = require("fs");
const path = require("path");

const Crop = require("../models/Crop");
const Farmer = require("../models/Farmer");
const CropCatalog = require("../models/CropCatalog");

const isValidObjectId = (id) => mongoose.Types.ObjectId.isValid(id);

exports.addCrop = async (req, res) => {
  try {
    const { farmerId, cropName, soilType, moistureLevel, irrigationStatus } = req.body;

    if (!isValidObjectId(farmerId)) {
      return res.status(400).json({ success: false, message: "Valid farmerId is required." });
    }

    const farmer = await Farmer.findById(farmerId);
    if (!farmer) {
      return res.status(404).json({ success: false, message: "Farmer not found." });
    }

    const crop = await Crop.create({ farmerId, cropName, soilType, moistureLevel, irrigationStatus });

    return res.status(201).json({ success: true, message: "Crop added successfully.", data: crop });
  } catch (error) {
    return res.status(500).json({ success: false, message: "Failed to add crop.", error: error.message });
  }
};

exports.getCropsByFarmer = async (req, res) => {
  try {
    const { farmerId } = req.params;

    if (!isValidObjectId(farmerId)) {
      return res.status(400).json({ success: false, message: "Invalid farmerId." });
    }

    const crops = await Crop.find({ farmerId }).sort({ createdAt: -1 });

    return res.status(200).json({ success: true, count: crops.length, data: crops });
  } catch (error) {
    return res.status(500).json({ success: false, message: "Failed to fetch crops.", error: error.message });
  }
};

exports.updateCrop = async (req, res) => {
  try {
    const { cropId } = req.params;
    const { farmerId } = req.body;

    if (!isValidObjectId(cropId) || !isValidObjectId(farmerId)) {
      return res.status(400).json({ success: false, message: "Valid cropId and farmerId are required." });
    }

    const crop = await Crop.findOneAndUpdate(
      { _id: cropId, farmerId },
      req.body,
      { new: true, runValidators: true }
    );

    if (!crop) {
      return res.status(404).json({ success: false, message: "Crop not found for this farmer." });
    }

    return res.status(200).json({ success: true, message: "Crop updated successfully.", data: crop });
  } catch (error) {
    return res.status(500).json({ success: false, message: "Failed to update crop.", error: error.message });
  }
};

exports.deleteCrop = async (req, res) => {
  try {
    const { cropId } = req.params;
    const { farmerId } = req.body;

    if (!isValidObjectId(cropId) || !isValidObjectId(farmerId)) {
      return res.status(400).json({ success: false, message: "Valid cropId and farmerId are required." });
    }

    const crop = await Crop.findOneAndDelete({ _id: cropId, farmerId });

    if (!crop) {
      return res.status(404).json({ success: false, message: "Crop not found for this farmer." });
    }

    return res.status(200).json({ success: true, message: "Crop deleted successfully." });
  } catch (error) {
    return res.status(500).json({ success: false, message: "Failed to delete crop.", error: error.message });
  }
};

exports.getAllCrops = async (req, res) => {
  try {
    const crops = await Crop.find().populate("farmerId", "name village phone").sort({ createdAt: -1 });

    return res.status(200).json({ success: true, count: crops.length, data: crops });
  } catch (error) {
    return res.status(500).json({ success: false, message: "Failed to fetch crops.", error: error.message });
  }
};

exports.seedCropCatalog = async (req, res) => {
  try {
    const constantsPath = path.join(__dirname, "../../frontend/constants.tsx");
    const fileContent = fs.readFileSync(constantsPath, "utf8");
    const match = fileContent.match(/export const CROP_DATA:\s*Crop\[\]\s*=\s*(\[[\s\S]*?\]);/);

    if (!match) {
      return res.status(500).json({ success: false, message: "Could not parse CROP_DATA from frontend/constants.tsx." });
    }

    const cropData = Function(`"use strict"; return (${match[1]});`)();

    if (!Array.isArray(cropData) || !cropData.length) {
      return res.status(400).json({ success: false, message: "No crop data found to seed." });
    }

    const operations = cropData.map((item) => ({
      updateOne: {
        filter: { cropId: item.id },
        update: {
          $set: {
            cropId: item.id,
            name: item.name,
            type: item.type,
            image: item.image,
            season: item.season,
            tips: item.tips || [],
            yieldEstimate: item.yieldEstimate,
            growthTimeline: item.growthTimeline
          }
        },
        upsert: true
      }
    }));

    const result = await CropCatalog.bulkWrite(operations, { ordered: false });
    const total = await CropCatalog.countDocuments();

    return res.status(200).json({
      success: true,
      message: "Crop catalog seeded successfully.",
      matchedCount: result.matchedCount || 0,
      modifiedCount: result.modifiedCount || 0,
      upsertedCount: result.upsertedCount || 0,
      total
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: "Failed to seed crop catalog.", error: error.message });
  }
};

exports.getCropCatalog = async (req, res) => {
  try {
    const catalog = await CropCatalog.find().sort({ name: 1 });
    return res.status(200).json({ success: true, count: catalog.length, data: catalog });
  } catch (error) {
    return res.status(500).json({ success: false, message: "Failed to fetch crop catalog.", error: error.message });
  }
};
