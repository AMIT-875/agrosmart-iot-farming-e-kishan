const express = require("express");
const router = express.Router();

const { receiveMoistureData, getMoistureByFarmer } = require("../controllers/iotController");

// IoT device data send karega
router.post("/moisture", receiveMoistureData);
router.post("/sensor-data", receiveMoistureData);

// Website data fetch karegi
router.get("/moisture/:farmerId", getMoistureByFarmer);

module.exports = router;