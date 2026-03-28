const mongoose = require("mongoose");

const Farmer = require("../models/Farmer");
const Crop = require("../models/Crop");
const Moisture = require("../models/Moisture");
const MFind = require("../models/MFind");
const ActivityLog = require("../models/ActivityLog");

const isValidObjectId = (id) => mongoose.Types.ObjectId.isValid(id);

exports.createFarmer = async (req, res) => {
  try {
    const { name, phone, village, landArea } = req.body;

    if (!name) {
      return res.status(400).json({ success: false, message: "Farmer name is required." });
    }

    const farmer = await Farmer.create({ name, phone, village, landArea });
    return res.status(201).json({ success: true, message: "Farmer created successfully.", data: farmer });
  } catch (error) {
    return res.status(500).json({ success: false, message: "Failed to create farmer.", error: error.message });
  }
};

exports.updateFarmer = async (req, res) => {
  try {
    const { farmerId } = req.params;

    if (!isValidObjectId(farmerId)) {
      return res.status(400).json({ success: false, message: "Invalid farmerId." });
    }

    const farmer = await Farmer.findByIdAndUpdate(farmerId, req.body, { new: true, runValidators: true });

    if (!farmer) {
      return res.status(404).json({ success: false, message: "Farmer not found." });
    }

    return res.status(200).json({ success: true, message: "Farmer updated successfully.", data: farmer });
  } catch (error) {
    return res.status(500).json({ success: false, message: "Failed to update farmer.", error: error.message });
  }
};

exports.deleteFarmer = async (req, res) => {
  try {
    const { farmerId } = req.params;

    if (!isValidObjectId(farmerId)) {
      return res.status(400).json({ success: false, message: "Invalid farmerId." });
    }

    const farmer = await Farmer.findByIdAndDelete(farmerId);

    if (!farmer) {
      return res.status(404).json({ success: false, message: "Farmer not found." });
    }

    await Promise.all([
      Crop.deleteMany({ farmerId }),
      Moisture.deleteMany({ farmerId }),
      MFind.deleteMany({ farmerId })
    ]);

    return res.status(200).json({ success: true, message: "Farmer deleted successfully." });
  } catch (error) {
    return res.status(500).json({ success: false, message: "Failed to delete farmer.", error: error.message });
  }
};

exports.getAllFarmers = async (req, res) => {
  try {
    const [farmers, sensorUsageStats] = await Promise.all([
      Farmer.find().sort({ createdAt: -1 }).lean(),
      Moisture.aggregate([
        {
          $sort: { timestamp: -1 }
        },
        {
          $group: {
            _id: "$farmerId",
            sensorUsageCount: { $sum: 1 },
            lastSensorSyncAt: { $first: "$timestamp" },
            latestMoisture: { $first: "$moistureLevel" }
          }
        }
      ])
    ]);

    const usageByFarmer = sensorUsageStats.reduce((acc, item) => {
      acc[item._id.toString()] = item;
      return acc;
    }, {});

    const farmerGroups = farmers.reduce((acc, farmer) => {
      const normalizedName = (farmer.name || "").trim().toLowerCase();
      const groupKey = normalizedName || farmer._id.toString();
      const usage = usageByFarmer[farmer._id.toString()];

      if (!acc[groupKey]) {
        acc[groupKey] = {
          ...farmer,
          sensorUsageCount: usage?.sensorUsageCount || 0,
          lastSensorSyncAt: usage?.lastSensorSyncAt || null,
          latestMoisture: usage?.latestMoisture ?? null
        };

        return acc;
      }

      acc[groupKey].loginCount = (acc[groupKey].loginCount || 0) + (farmer.loginCount || 0);
      acc[groupKey].sensorUsageCount = (acc[groupKey].sensorUsageCount || 0) + (usage?.sensorUsageCount || 0);

      if (farmer.lastLoginAt && (!acc[groupKey].lastLoginAt || new Date(farmer.lastLoginAt) > new Date(acc[groupKey].lastLoginAt))) {
        acc[groupKey].lastLoginAt = farmer.lastLoginAt;
      }

      if (usage?.lastSensorSyncAt && (!acc[groupKey].lastSensorSyncAt || new Date(usage.lastSensorSyncAt) > new Date(acc[groupKey].lastSensorSyncAt))) {
        acc[groupKey].lastSensorSyncAt = usage.lastSensorSyncAt;
        acc[groupKey].latestMoisture = usage.latestMoisture;
      }

      if (!acc[groupKey].phone && farmer.phone) {
        acc[groupKey].phone = farmer.phone;
      }

      if (!acc[groupKey].village && farmer.village) {
        acc[groupKey].village = farmer.village;
      }

      if ((acc[groupKey].landArea === undefined || acc[groupKey].landArea === null) && farmer.landArea !== undefined) {
        acc[groupKey].landArea = farmer.landArea;
      }

      return acc;
    }, {});

    const enrichedFarmers = Object.values(farmerGroups);

    return res.status(200).json({ success: true, count: enrichedFarmers.length, data: enrichedFarmers });
  } catch (error) {
    return res.status(500).json({ success: false, message: "Failed to fetch farmers.", error: error.message });
  }
};

exports.updateAnyFarmerCrop = async (req, res) => {
  try {
    const { cropId } = req.params;

    if (!isValidObjectId(cropId)) {
      return res.status(400).json({ success: false, message: "Invalid cropId." });
    }

    const crop = await Crop.findByIdAndUpdate(cropId, req.body, { new: true, runValidators: true });

    if (!crop) {
      return res.status(404).json({ success: false, message: "Crop not found." });
    }

    const io = req.app.get("io");
    io.emit("cropUpdated", crop);
    io.to(`farmer_${crop.farmerId.toString()}`).emit("cropUpdated", crop);

    return res.status(200).json({ success: true, message: "Crop updated by admin.", data: crop });
  } catch (error) {
    return res.status(500).json({ success: false, message: "Failed to update crop.", error: error.message });
  }
};

exports.getAllMoistureData = async (req, res) => {
  try {
    const data = await Moisture.find().sort({ timestamp: -1 }).populate("farmerId", "name phone village");
    return res.status(200).json({ success: true, count: data.length, data });
  } catch (error) {
    return res.status(500).json({ success: false, message: "Failed to fetch moisture data.", error: error.message });
  }
};

exports.updateCropGlobally = async (req, res) => {
  try {
    const { filter = {}, update = {} } = req.body;

    if (!Object.keys(update).length) {
      return res.status(400).json({ success: false, message: "Update payload is required." });
    }

    const result = await Crop.updateMany(filter, { $set: update });
    const updatedCrops = await Crop.find(filter);

    req.app.get("io").emit("cropUpdated", {
      scope: "global",
      matchedCount: result.matchedCount,
      modifiedCount: result.modifiedCount,
      crops: updatedCrops
    });

    return res.status(200).json({
      success: true,
      message: "Global crop update completed.",
      matchedCount: result.matchedCount,
      modifiedCount: result.modifiedCount,
      data: updatedCrops
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: "Failed to perform global crop update.", error: error.message });
  }
};

exports.getMyProfile = async (req, res) => {
  try {
    const { adminId } = req.params;

    if (!isValidObjectId(adminId)) {
      return res.status(400).json({ success: false, message: "Invalid adminId." });
    }

    const Admin = require("../models/Admin");
    const admin = await Admin.findById(adminId);

    if (!admin) {
      return res.status(404).json({ success: false, message: "Admin not found." });
    }

    return res.status(200).json({ success: true, data: admin });
  } catch (error) {
    return res.status(500).json({ success: false, message: "Failed to fetch admin profile.", error: error.message });
  }
};

exports.updateMyProfile = async (req, res) => {
  try {
    const { adminId } = req.params;

    if (!isValidObjectId(adminId)) {
      return res.status(400).json({ success: false, message: "Invalid adminId." });
    }

    const Admin = require("../models/Admin");
    const admin = await Admin.findByIdAndUpdate(adminId, req.body, { new: true, runValidators: true });

    if (!admin) {
      return res.status(404).json({ success: false, message: "Admin not found." });
    }

    return res.status(200).json({ success: true, message: "Admin profile updated successfully.", data: admin });
  } catch (error) {
    return res.status(500).json({ success: false, message: "Failed to update admin profile.", error: error.message });
  }
};

exports.getActivityLogs = async (req, res) => {
  try {
    const { userId, action, limit = 100, skip = 0 } = req.query;
    const filter = {};

    if (userId) {
      if (!isValidObjectId(userId)) {
        return res.status(400).json({ success: false, message: "Invalid userId." });
      }
      filter.userId = userId;
    }

    if (action && ["LOGIN", "LOGOUT"].includes(action.toUpperCase())) {
      filter.action = action.toUpperCase();
    }

    const logs = await ActivityLog.find(filter)
      .sort({ timestamp: -1 })
      .limit(Number(limit))
      .skip(Number(skip))
      .lean();

    const total = await ActivityLog.countDocuments(filter);

    return res.status(200).json({
      success: true,
      count: logs.length,
      total,
      data: logs
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: "Failed to fetch activity logs.", error: error.message });
  }
};
