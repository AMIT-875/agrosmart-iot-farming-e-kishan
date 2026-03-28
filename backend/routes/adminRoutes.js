const express = require("express");

const roleCheck = require("../middleware/roleMiddleware");
const {
  createFarmer,
  updateFarmer,
  deleteFarmer,
  getAllFarmers,
  updateAnyFarmerCrop,
  getAllMoistureData,
  updateCropGlobally,
  getActivityLogs,
  getMyProfile,
  updateMyProfile
} = require("../controllers/adminController");

const router = express.Router();

// Static admin management paths MUST appear before dynamic :adminId path
router.post("/farmers", roleCheck(["admin"]), createFarmer);
router.put("/farmers/:farmerId", roleCheck(["admin"]), updateFarmer);
router.delete("/farmers/:farmerId", roleCheck(["admin"]), deleteFarmer);
router.get("/farmers", roleCheck(["admin"]), getAllFarmers);
router.put("/crops/:cropId", roleCheck(["admin"]), updateAnyFarmerCrop);
router.patch("/crops/global", roleCheck(["admin"]), updateCropGlobally);
router.get("/moisture", roleCheck(["admin"]), getAllMoistureData);
router.get("/activity-logs", roleCheck(["admin"]), getActivityLogs);

// Dynamic admin profile endpoints
router.get("/:adminId", roleCheck(["admin"]), getMyProfile);
router.put("/:adminId", roleCheck(["admin"]), updateMyProfile);

module.exports = router;
