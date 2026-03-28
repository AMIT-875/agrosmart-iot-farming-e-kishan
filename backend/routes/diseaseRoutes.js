const express = require("express");

const roleCheck = require("../middleware/roleMiddleware");
const { getAllDiseases, seedDiseaseCatalog } = require("../controllers/diseaseController");

const router = express.Router();

router.get("/", roleCheck(["admin", "farmer"]), getAllDiseases);
router.post("/seed", roleCheck(["admin"]), seedDiseaseCatalog);

module.exports = router;
