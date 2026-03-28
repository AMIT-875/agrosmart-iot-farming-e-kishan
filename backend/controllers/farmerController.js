const mongoose = require("mongoose");

const Admin = require("../models/Admin");
const Farmer = require("../models/Farmer");
const Moisture = require("../models/Moisture");
const ActivityLog = require("../models/ActivityLog");

const isValidObjectId = (id) => mongoose.Types.ObjectId.isValid(id);

exports.roleLogin = async (req, res) => {
  try {
    const { role, adminId, farmerId, name, phone, village, region, landArea } = req.body;

    if (!role) {
      return res.status(400).json({ success: false, message: "Role is required." });
    }

    const normalizedRole = role.toLowerCase();

    if (!["admin", "farmer"].includes(normalizedRole)) {
      return res.status(400).json({ success: false, message: "Role must be either admin or farmer." });
    }

    if (normalizedRole === "admin") {
      let admin = null;
      if (adminId && isValidObjectId(adminId)) {
        admin = await Admin.findById(adminId);
      }

      if (!admin && name) {
        admin = await Admin.findOne({ name: name.trim() });
      }

      if (!admin && name) {
        admin = await Admin.create({ name, phone, region });
      }

      await ActivityLog.create({
        userId: admin._id,
        userRole: "Admin",
        userName: admin.name,
        action: "LOGIN",
        timestamp: new Date()
      });

      return res.status(200).json({
        success: true,
        message: "Admin role selected successfully.",
        role: normalizedRole,
        data: admin
      });
    }

    let farmer = null;
    if (farmerId && isValidObjectId(farmerId)) {
      farmer = await Farmer.findById(farmerId);
    }

    if (!farmer && name) {
      farmer = await Farmer.findOne({ name: name.trim() });
    }

    if (!farmer && name) {
      farmer = await Farmer.create({
        name: name.trim(),
        phone,
        village,
        landArea,
        loginCount: 1,
        lastLoginAt: new Date()
      });
    } else if (farmer) {
      farmer.loginCount = (farmer.loginCount || 0) + 1;
      farmer.lastLoginAt = new Date();

      if (!farmer.phone && phone) {
        farmer.phone = phone;
      }

      if (!farmer.village && village) {
        farmer.village = village;
      }

      if ((farmer.landArea === undefined || farmer.landArea === null) && landArea !== undefined) {
        farmer.landArea = landArea;
      }

      await farmer.save();
    }

    await ActivityLog.create({
      userId: farmer._id,
      userRole: "Farmer",
      userName: farmer.name,
      action: "LOGIN",
      timestamp: new Date()
    });

    return res.status(200).json({
      success: true,
      message: "Farmer role selected successfully.",
      role: normalizedRole,
      data: farmer
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: "Role login failed.", error: error.message });
  }
};

exports.createMyProfile = async (req, res) => {
  try {
    const { name, phone, village, landArea } = req.body;

    if (!name) {
      return res.status(400).json({ success: false, message: "Name is required." });
    }

    const farmer = await Farmer.create({ name, phone, village, landArea });
    return res.status(201).json({ success: true, message: "Farmer profile created.", data: farmer });
  } catch (error) {
    return res.status(500).json({ success: false, message: "Failed to create profile.", error: error.message });
  }
};

exports.getMyProfile = async (req, res) => {
  try {
    const { farmerId } = req.params;

    if (!isValidObjectId(farmerId)) {
      return res.status(400).json({ success: false, message: "Invalid farmerId." });
    }

    const farmer = await Farmer.findById(farmerId);

    if (!farmer) {
      return res.status(404).json({ success: false, message: "Farmer not found." });
    }

    return res.status(200).json({ success: true, data: farmer });
  } catch (error) {
    return res.status(500).json({ success: false, message: "Failed to fetch profile.", error: error.message });
  }
};

exports.updateMyProfile = async (req, res) => {
  try {
    const { farmerId } = req.params;

    if (!isValidObjectId(farmerId)) {
      return res.status(400).json({ success: false, message: "Invalid farmerId." });
    }

    if (req.body.farmerId && req.body.farmerId !== farmerId) {
      return res.status(403).json({ success: false, message: "You can update only your own profile." });
    }

    const farmer = await Farmer.findByIdAndUpdate(farmerId, req.body, { new: true, runValidators: true });

    if (!farmer) {
      return res.status(404).json({ success: false, message: "Farmer not found." });
    }

    return res.status(200).json({ success: true, message: "Profile updated successfully.", data: farmer });
  } catch (error) {
    return res.status(500).json({ success: false, message: "Failed to update profile.", error: error.message });
  }
};

exports.deleteMyProfile = async (req, res) => {
  try {
    const { farmerId } = req.params;

    if (!isValidObjectId(farmerId)) {
      return res.status(400).json({ success: false, message: "Invalid farmerId." });
    }

    if (req.body.farmerId && req.body.farmerId !== farmerId) {
      return res.status(403).json({ success: false, message: "You can delete only your own profile." });
    }

    const farmer = await Farmer.findByIdAndDelete(farmerId);

    if (!farmer) {
      return res.status(404).json({ success: false, message: "Farmer not found." });
    }

    return res.status(200).json({ success: true, message: "Farmer profile deleted." });
  } catch (error) {
    return res.status(500).json({ success: false, message: "Failed to delete profile.", error: error.message });
  }
};

exports.getLiveMoisture = async (req, res) => {
  try {
    const { farmerId } = req.params;

    if (!isValidObjectId(farmerId)) {
      return res.status(400).json({ success: false, message: "Invalid farmerId." });
    }

    const latest = await Moisture.findOne({ farmerId }).sort({ timestamp: -1 });

    if (!latest) {
      return res.status(404).json({ success: false, message: "No moisture data found for this farmer." });
    }

    return res.status(200).json({ success: true, data: latest });
  } catch (error) {
    return res.status(500).json({ success: false, message: "Failed to fetch live moisture.", error: error.message });
  }
};

exports.roleLogout = async (req, res) => {
  try {
    const { userId, userRole, userName } = req.body;

    if (!userId || !userRole || !userName) {
      return res.status(400).json({
        success: false,
        message: "userId, userRole, and userName are required."
      });
    }

    if (!["Admin", "Farmer"].includes(userRole)) {
      return res.status(400).json({
        success: false,
        message: "userRole must be either Admin or Farmer."
      });
    }

    await ActivityLog.create({
      userId,
      userRole,
      userName,
      action: "LOGOUT",
      timestamp: new Date()
    });

    return res.status(200).json({
      success: true,
      message: "Logout recorded successfully."
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Failed to record logout.",
      error: error.message
    });
  }
};
