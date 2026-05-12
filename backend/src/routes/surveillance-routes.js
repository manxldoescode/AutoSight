const express = require("express");
const router = express.Router();
const isLoggedin = require("../middleware/authMiddleware");
const {
  startSurveillance,
  stopSurvellance,
} = require("../controller/surveillance-controller");
const {
  getSessionLogs,
  getHistory,
  deleteSessionLogs,
} = require("../controller/log-controller");

router.post("/start", isLoggedin, startSurveillance);
router.post("/stop/:sessionId", isLoggedin, stopSurvellance);
router.get("/logs/history", isLoggedin, getHistory);
router.get("/logs/:sessionId", isLoggedin, getSessionLogs);
router.delete("/logs/:sessionId", isLoggedin, deleteSessionLogs);

module.exports = router;
