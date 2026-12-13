const express = require("express");

const router = express.Router();

const {
    getMonitoringHistory,
    getServiceMonitoring,
    runMonitoring,
    getLatestMonitoring
} = require("../controllers/monitoringController");


router.get("/", getMonitoringHistory);

router.get("/latest", getLatestMonitoring);

router.get("/service/:serviceId", getServiceMonitoring);

router.post("/run", runMonitoring);


module.exports = router;