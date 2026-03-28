const express = require("express");

const roleCheck = require("../middleware/roleMiddleware");
const {
  addCrop,
  getCropsByFarmer,
  updateCrop,
  deleteCrop,
  getAllCrops,
  seedCropCatalog,
  getCropCatalog
} = require("../controllers/cropController");

const router = express.Router();

router.post("/", roleCheck(["farmer"]), addCrop);
router.get("/farmer/:farmerId", roleCheck(["farmer", "admin"]), getCropsByFarmer);
router.put("/:cropId", roleCheck(["farmer"]), updateCrop);
router.delete("/:cropId", roleCheck(["farmer"]), deleteCrop);
router.get("/", roleCheck(["admin"]), getAllCrops);
router.post("/catalog/seed", roleCheck(["admin"]), seedCropCatalog);
router.get("/catalog", roleCheck(["admin", "farmer"]), getCropCatalog);

module.exports = router;
