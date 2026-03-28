const mongoose = require("mongoose");

const activityLogSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      required: true,
      refPath: "userRole"
    },
    userRole: {
      type: String,
      enum: ["Farmer", "Admin"],
      required: true
    },
    userName: {
      type: String,
      required: true,
      trim: true
    },
    action: {
      type: String,
      enum: ["LOGIN", "LOGOUT"],
      required: true
    },
    ipAddress: {
      type: String,
      default: null
    },
    userAgent: {
      type: String,
      default: null
    },
    timestamp: {
      type: Date,
      default: Date.now
    }
  },
  { timestamps: false }
);

// Index for fast queries
activityLogSchema.index({ userId: 1, action: 1 });
activityLogSchema.index({ timestamp: -1 });
activityLogSchema.index({ userRole: 1 });

module.exports = mongoose.model("ActivityLog", activityLogSchema);
