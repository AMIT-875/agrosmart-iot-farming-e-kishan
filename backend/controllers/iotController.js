const mongoose = require("mongoose");

const Moisture = require("../models/Moisture");
const Farmer = require("../models/Farmer");

const isValidObjectId = (id) => mongoose.Types.ObjectId.isValid(id);

exports.receiveMoistureData = async (req, res) => {
  try {
    const { farmerId, moistureLevel, humidity } = req.body;

    if (!isValidObjectId(farmerId)) {
      return res.status(400).json({ success: false, message: "Valid farmerId is required." });
    }

    if (typeof moistureLevel !== "number" || moistureLevel < 0 || moistureLevel > 100) {
      return res.status(400).json({ success: false, message: "moistureLevel must be a number between 0 and 100." });
    }

    if (typeof humidity !== "number" || humidity < 0 || humidity > 100) {
      return res.status(400).json({ success: false, message: "humidity must be a number between 0 and 100." });
    }

    const farmer = await Farmer.findById(farmerId);
    if (!farmer) {
      return res.status(404).json({ success: false, message: "Farmer not found." });
    }

    const moistureData = await Moisture.create({
      farmerId,
      moistureLevel,
      humidity,
      timestamp: new Date()
    });

    const payload = {
      farmerId: farmerId.toString(),
      moistureLevel,
      humidity,
      timestamp: moistureData.timestamp
    };

    const io = req.app.get("io");
    io.emit("sensorDataUpdate", payload);
    io.to(`farmer_${farmerId}`).emit("sensorDataUpdate", payload);

    return res.status(201).json({
      success: true,
      message: "Moisture data stored successfully.",
      data: moistureData
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: "Failed to store moisture data.", error: error.message });
  }
};

exports.getMoistureByFarmer = async (req, res) => {
  try {
    const { farmerId } = req.params;

    if (!isValidObjectId(farmerId)) {
      return res.status(400).json({ success: false, message: "Invalid farmerId." });
    }

    const moistureData = await Moisture.find({ farmerId }).sort({ timestamp: -1 });

    return res.status(200).json({ success: true, count: moistureData.length, data: moistureData });
  } catch (error) {
    return res.status(500).json({ success: false, message: "Failed to fetch moisture data.", error: error.message });
  }
};
