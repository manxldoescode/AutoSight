const express = require('express')
const router = express.Router();
const isLoggedin = require("../middleware/authMiddleware");
const {startSurveillance} = require('../controller/surveillance-controller')
const {getSessionLogs} = require("../controller/log-controller")


router.post("/start", isLoggedin, startSurveillance);
router.get("/logs/:sessionId", isLoggedin, getSessionLogs);


module.exports = router;