const express = require("express");

const router = express.Router();

const {
    getAnalytics,
    getResponseTimeHistory,
    getIncidentAnalytics
} = require("../controllers/analyticsController");


router.get("/", getAnalytics);

router.get("/response-time", getResponseTimeHistory);

router.get("/incidents", getIncidentAnalytics);


module.exports = router;