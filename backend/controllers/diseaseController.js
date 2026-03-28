const fs = require("fs");
const path = require("path");

const Disease = require("../models/Disease");

exports.getAllDiseases = async (req, res) => {
  try {
    const diseases = await Disease.find().sort({ name: 1 });
    return res.status(200).json({ success: true, count: diseases.length, data: diseases });
  } catch (error) {
    return res.status(500).json({ success: false, message: "Failed to fetch diseases.", error: error.message });
  }
};

exports.seedDiseaseCatalog = async (req, res) => {
  try {
    const constantsPath = path.join(__dirname, "../../frontend/constants.tsx");
    const fileContent = fs.readFileSync(constantsPath, "utf8");
    const match = fileContent.match(/export const DISEASE_DATA:\s*Disease\[\]\s*=\s*(\[[\s\S]*?\]);/);

    if (!match) {
      return res.status(500).json({ success: false, message: "Could not parse DISEASE_DATA from frontend/constants.tsx." });
    }

    const diseaseData = Function(`"use strict"; return (${match[1]});`)();

    if (!Array.isArray(diseaseData) || !diseaseData.length) {
      return res.status(400).json({ success: false, message: "No disease data found to seed." });
    }

    const operations = diseaseData.map((item) => ({
      updateOne: {
        filter: { diseaseId: item.id },
        update: {
          $set: {
            diseaseId: item.id,
            name: item.name,
            category: item.category,
            symptoms: item.symptoms || [],
            treatment: item.treatment || [],
            medicine: item.medicine || [],
            image: item.image || "",
            expertName: item.expertName || "",
            expertImage: item.expertImage || "",
            prevention: item.prevention || "",
            affectedRegions: item.affectedRegions || []
          }
        },
        upsert: true
      }
    }));

    const result = await Disease.bulkWrite(operations, { ordered: false });
    const total = await Disease.countDocuments();

    return res.status(200).json({
      success: true,
      message: "Disease catalog seeded successfully.",
      matchedCount: result.matchedCount || 0,
      modifiedCount: result.modifiedCount || 0,
      upsertedCount: (result.upsertedCount || 0),
      total
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: "Failed to seed disease catalog.", error: error.message });
  }
};
