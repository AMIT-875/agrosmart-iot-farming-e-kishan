const mongoose = require("mongoose");

const mFindSchema = new mongoose.Schema({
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
  issueDescription: {
    type: String,
    required: true,
    trim: true
  },
  recommendation: {
    type: String,
    default: "Pending review by admin",
    trim: true
  },
  createdAt: {
    type: Date,
    default: Date.now
  }
});

module.exports = mongoose.model("MFind", mFindSchema, "mfind_issues");
