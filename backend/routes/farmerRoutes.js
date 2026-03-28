const express = require("express");

const roleCheck = require("../middleware/roleMiddleware");
const {
  roleLogin,
  roleLogout,
  createMyProfile,
  getMyProfile,
  updateMyProfile,
  deleteMyProfile,
  getLiveMoisture
} = require("../controllers/farmerController");

const router = express.Router();

router.post("/login", roleLogin);
router.post("/logout", roleLogout);
router.post("/", roleCheck(["farmer"]), createMyProfile);
router.get("/:farmerId", roleCheck(["farmer", "admin"]), getMyProfile);
router.put("/:farmerId", roleCheck(["farmer", "admin"]), updateMyProfile);
router.delete("/:farmerId", roleCheck(["farmer"]), deleteMyProfile);
router.get("/:farmerId/moisture/live", roleCheck(["farmer", "admin"]), getLiveMoisture);

module.exports = router;
