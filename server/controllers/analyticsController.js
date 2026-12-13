const Service = require("../Models/Service");
const Monitoring = require("../Models/Monitoring");
const Incident = require("../Models/Incident");


// GET DASHBOARD AND ANALYTICS STATISTICS
exports.getAnalytics = async (req, res) => {

    try {

        const [
            totalServices,
            activeServices,
            inactiveServices,
            totalIncidents,
            openIncidents,
            investigatingIncidents,
            resolvedIncidents,
            latestMonitoring
        ] = await Promise.all([

            Service.countDocuments(),

            Service.countDocuments({
                status: "Active"
            }),

            Service.countDocuments({
                status: "Inactive"
            }),

            Incident.countDocuments(),

            Incident.countDocuments({
                status: "Open"
            }),

            Incident.countDocuments({
                status: "Investigating"
            }),

            Incident.countDocuments({
                status: "Resolved"
            }),

            Monitoring.aggregate([
                {
                    $sort: {
                        checkedAt: -1
                    }
                },
                {
                    $group: {
                        _id: "$serviceId",
                        status: {
                            $first: "$status"
                        },
                        responseTime: {
                            $first: "$responseTime"
                        }
                    }
                }
            ])

        ]);


        const servicesUp = latestMonitoring.filter(
            item => item.status === "Up"
        ).length;

        const servicesDown = latestMonitoring.filter(
            item => item.status === "Down"
        ).length;

        const responseTimes = latestMonitoring
            .filter(item => item.status === "Up" && item.responseTime !== null)
            .map(item => item.responseTime);

        const averageResponseTime = responseTimes.length
            ? Math.round(
                responseTimes.reduce((a, b) => a + b, 0) /
                responseTimes.length
            )
            : 0;


        const uptime = latestMonitoring.length
            ? Number(
                (servicesUp / latestMonitoring.length * 100).toFixed(2)
            )
            : 0;


        res.status(200).json({

            services: {
                total: totalServices,
                active: activeServices,
                inactive: inactiveServices,
                up: servicesUp,
                down: servicesDown
            },

            incidents: {
                total: totalIncidents,
                open: openIncidents,
                investigating: investigatingIncidents,
                resolved: resolvedIncidents
            },

            monitoring: {
                uptime,
                averageResponseTime
            }

        });

    } catch (error) {

        res.status(500).json({
            message: error.message
        });

    }

};


// GET RESPONSE TIME HISTORY
exports.getResponseTimeHistory = async (req, res) => {

    try {

        const history = await Monitoring.aggregate([

            {
                $match: {
                    checkedAt: {
                        $gte: new Date(
                            Date.now() - 24 * 60 * 60 * 1000
                        )
                    },
                    status: "Up",
                    responseTime: {
                        $ne: null
                    }
                }
            },

            {
                $group: {
                    _id: {
                        $dateToString: {
                            format: "%Y-%m-%d %H:00",
                            date: "$checkedAt"
                        }
                    },

                    averageResponseTime: {
                        $avg: "$responseTime"
                    }
                }
            },

            {
                $sort: {
                    _id: 1
                }
            }

        ]);

        res.status(200).json(history);

    } catch (error) {

        res.status(500).json({
            message: error.message
        });

    }

};


// GET INCIDENT ANALYTICS
exports.getIncidentAnalytics = async (req, res) => {

    try {

        const analytics = await Incident.aggregate([

            {
                $group: {
                    _id: "$severity",
                    count: {
                        $sum: 1
                    }
                }
            }

        ]);

        res.status(200).json(analytics);

    } catch (error) {

        res.status(500).json({
            message: error.message
        });

    }

};