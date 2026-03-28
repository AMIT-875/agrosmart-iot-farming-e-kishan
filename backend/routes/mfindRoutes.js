const express = require("express");

const roleCheck = require("../middleware/roleMiddleware");
const {
  createIssue,
  getAllIssues,
  getIssuesByFarmer,
  getMoistureFeed,
  updateIssue,
  updateRecommendation,
  deleteIssue
} = require("../controllers/mfindController");

const router = express.Router();

router.post("/", roleCheck(["farmer"]), createIssue);
router.get("/", roleCheck(["admin"]), getAllIssues);
router.get("/moisture-feed", roleCheck(["farmer", "admin"]), getMoistureFeed);
router.get("/farmer/:farmerId", roleCheck(["farmer", "admin"]), getIssuesByFarmer);
router.put("/:issueId", roleCheck(["farmer"]), updateIssue);
router.patch("/:issueId/recommendation", roleCheck(["admin"]), updateRecommendation);
router.delete("/:issueId", roleCheck(["admin", "farmer"]), deleteIssue);

module.exports = router;
