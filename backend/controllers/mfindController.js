const mongoose = require("mongoose");

const MFind = require("../models/MFind");
const Moisture = require("../models/Moisture");
const Farmer = require("../models/Farmer");

const isValidObjectId = (id) => mongoose.Types.ObjectId.isValid(id);

exports.createIssue = async (req, res) => {
  try {
    const { farmerId, cropName, issueDescription } = req.body;

    if (!isValidObjectId(farmerId)) {
      return res.status(400).json({ success: false, message: "Valid farmerId is required." });
    }

    const farmer = await Farmer.findById(farmerId);
    if (!farmer) {
      return res.status(404).json({ success: false, message: "Farmer not found." });
    }

    const issue = await MFind.create({ farmerId, cropName, issueDescription });
    return res.status(201).json({ success: true, message: "Issue created successfully.", data: issue });
  } catch (error) {
    return res.status(500).json({ success: false, message: "Failed to create issue.", error: error.message });
  }
};

exports.getAllIssues = async (req, res) => {
  try {
    const issues = await MFind.find().populate("farmerId", "name village phone").sort({ createdAt: -1 });
    return res.status(200).json({ success: true, count: issues.length, data: issues });
  } catch (error) {
    return res.status(500).json({ success: false, message: "Failed to fetch issues.", error: error.message });
  }
};

exports.getIssuesByFarmer = async (req, res) => {
  try {
    const { farmerId } = req.params;

    if (!isValidObjectId(farmerId)) {
      return res.status(400).json({ success: false, message: "Invalid farmerId." });
    }

    const issues = await MFind.find({ farmerId }).sort({ createdAt: -1 });
    return res.status(200).json({ success: true, count: issues.length, data: issues });
  } catch (error) {
    return res.status(500).json({ success: false, message: "Failed to fetch farmer issues.", error: error.message });
  }
};

exports.getMoistureFeed = async (req, res) => {
  try {
    const { farmerId } = req.query;
    const filter = {};

    if (farmerId) {
      if (!isValidObjectId(farmerId)) {
        return res.status(400).json({ success: false, message: "Invalid farmerId." });
      }
      filter.farmerId = farmerId;
    }

    const moistureFeed = await Moisture.find(filter)
      .populate("farmerId", "name village")
      .sort({ timestamp: -1 })
      .limit(100);

    return res.status(200).json({
      success: true,
      count: moistureFeed.length,
      data: moistureFeed
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: "Failed to fetch moisture feed.", error: error.message });
  }
};

exports.updateIssue = async (req, res) => {
  try {
    const { issueId } = req.params;
    const { farmerId, cropName, issueDescription } = req.body;

    if (!isValidObjectId(issueId) || !isValidObjectId(farmerId)) {
      return res.status(400).json({ success: false, message: "Valid issueId and farmerId are required." });
    }

    const issue = await MFind.findOneAndUpdate(
      { _id: issueId, farmerId },
      { cropName, issueDescription },
      { new: true, runValidators: true }
    );

    if (!issue) {
      return res.status(404).json({ success: false, message: "Issue not found for this farmer." });
    }

    return res.status(200).json({ success: true, message: "Issue updated successfully.", data: issue });
  } catch (error) {
    return res.status(500).json({ success: false, message: "Failed to update issue.", error: error.message });
  }
};

exports.updateRecommendation = async (req, res) => {
  try {
    const { issueId } = req.params;
    const { recommendation } = req.body;

    if (!isValidObjectId(issueId)) {
      return res.status(400).json({ success: false, message: "Invalid issueId." });
    }

    if (!recommendation) {
      return res.status(400).json({ success: false, message: "recommendation is required." });
    }

    const issue = await MFind.findByIdAndUpdate(issueId, { recommendation }, { new: true, runValidators: true });

    if (!issue) {
      return res.status(404).json({ success: false, message: "Issue not found." });
    }

    return res.status(200).json({ success: true, message: "Recommendation updated successfully.", data: issue });
  } catch (error) {
    return res.status(500).json({ success: false, message: "Failed to update recommendation.", error: error.message });
  }
};

exports.deleteIssue = async (req, res) => {
  try {
    const { issueId } = req.params;

    if (!isValidObjectId(issueId)) {
      return res.status(400).json({ success: false, message: "Invalid issueId." });
    }

    if (req.role === "farmer") {
      const { farmerId } = req.body;

      if (!isValidObjectId(farmerId)) {
        return res.status(400).json({ success: false, message: "Valid farmerId is required for farmer delete." });
      }

      const issue = await MFind.findOneAndDelete({ _id: issueId, farmerId });
      if (!issue) {
        return res.status(404).json({ success: false, message: "Issue not found for this farmer." });
      }

      return res.status(200).json({ success: true, message: "Issue deleted successfully." });
    }

    const issue = await MFind.findByIdAndDelete(issueId);

    if (!issue) {
      return res.status(404).json({ success: false, message: "Issue not found." });
    }

    return res.status(200).json({ success: true, message: "Issue deleted successfully." });
  } catch (error) {
    return res.status(500).json({ success: false, message: "Failed to delete issue.", error: error.message });
  }
};
