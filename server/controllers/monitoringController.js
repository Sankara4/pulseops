const mongoose = require("mongoose");
const Monitoring = require("../Models/Monitoring");
const Service = require("../Models/Service");
const Settings = require("../Models/Settings");

const checkServiceHealth = async (service) => {
    try {
        let serviceId = service?._id || service?.id || service?.serviceId;

        if (!serviceId && service?.serviceName && service?.serviceUrl) {
            const existingService = await Service.findOne({
                serviceName: service.serviceName,
                serviceUrl: service.serviceUrl
            });

            if (existingService) {
                serviceId = existingService._id;
            }
        }

        if (!serviceId || !mongoose.Types.ObjectId.isValid(serviceId)) {
            console.error("Monitoring failed: Valid Service ID not found.", service);
            return null;
        }

        const [serviceDocument, settings] = await Promise.all([
            Service.findById(serviceId),
            Settings.findOne()
        ]);

        if (!serviceDocument) {
            console.error("Service not found in MongoDB:", serviceId);
            return null;
        }

        const timeout = settings?.requestTimeout || 10000;
        const startTime = Date.now();

        let status = "Down";
        let statusCode = null;
        let errorMessage = null;

        try {
            if (!serviceDocument.serviceUrl) {
                throw new Error("Service URL is missing.");
            }

            const url = new URL(serviceDocument.serviceUrl);

            if (!["http:", "https:"].includes(url.protocol)) {
                throw new Error("Only HTTP and HTTPS URLs are supported.");
            }

            const response = await fetch(url, {
                method: "GET",
                signal: AbortSignal.timeout(timeout),
                redirect: "follow"
            });

            statusCode = response.status;
            status = response.ok ? "Up" : "Down";

            if (response.body) {
                await response.body.cancel();
            }

            if (!response.ok) {
                errorMessage = `HTTP Error: ${response.status}`;
            }
        } catch (error) {
            status = "Down";
            errorMessage = error.message;
        }

        const responseTime = Date.now() - startTime;

        const monitoringRecord = await Monitoring.create({
            serviceId: serviceDocument._id,
            status,
            statusCode,
            responseTime,
            errorMessage,
            checkedAt: new Date()
        });

        console.log(`${serviceDocument.serviceName}: ${status} (${responseTime}ms)`);
        return monitoringRecord;
    } catch (error) {
        console.error(
            `Monitoring failed for ${service?.serviceName || "Unknown Service"}:`,
            error.message
        );
        return null;
    }
};

exports.getMonitoringHistory = async (req, res) => {
    try {
        const history = await Monitoring.find()
            .populate("serviceId", "serviceName serviceUrl environment")
            .sort({ checkedAt: -1 })
            .limit(200);

        res.status(200).json(history);
    } catch (error) {
        res.status(500).json({
            message: "Failed to fetch monitoring history",
            error: error.message
        });
    }
};

exports.getServiceMonitoring = async (req, res) => {
    try {
        const { serviceId } = req.params;

        if (!mongoose.Types.ObjectId.isValid(serviceId)) {
            return res.status(400).json({ message: "Invalid service ID" });
        }

        const history = await Monitoring.find({ serviceId })
            .sort({ checkedAt: -1 })
            .limit(100);

        res.status(200).json(history);
    } catch (error) {
        res.status(500).json({
            message: "Failed to fetch service monitoring",
            error: error.message
        });
    }
};

exports.runMonitoring = async (req, res) => {
    try {
        const services = await Service.find({ status: "Active" });

        if (services.length === 0) {
            return res.status(200).json({
                message: "No active services available for monitoring",
                totalServices: 0,
                results: []
            });
        }

        const results = [];

        for (const service of services) {
            const result = await checkServiceHealth(service);

            results.push({
                serviceName: service.serviceName,
                status: result?.status || "Failed",
                responseTime: result?.responseTime || null,
                result
            });
        }

        res.status(200).json({
            message: "Monitoring completed",
            totalServices: services.length,
            results
        });
    } catch (error) {
        res.status(500).json({
            message: "Monitoring failed",
            error: error.message
        });
    }
};

exports.getLatestMonitoring = async (req, res) => {
    try {
        const latest = await Monitoring.aggregate([
            { $sort: { checkedAt: -1 } },
            {
                $group: {
                    _id: "$serviceId",
                    status: { $first: "$status" },
                    responseTime: { $first: "$responseTime" },
                    statusCode: { $first: "$statusCode" },
                    errorMessage: { $first: "$errorMessage" },
                    checkedAt: { $first: "$checkedAt" }
                }
            },
            {
                $lookup: {
                    from: Service.collection.name,
                    localField: "_id",
                    foreignField: "_id",
                    as: "service"
                }
            },
            { $unwind: "$service" },
            {
                $project: {
                    _id: 0,
                    serviceId: "$_id",
                    serviceName: "$service.serviceName",
                    serviceUrl: "$service.serviceUrl",
                    environment: "$service.environment",
                    status: 1,
                    responseTime: 1,
                    statusCode: 1,
                    errorMessage: 1,
                    checkedAt: 1
                }
            }
        ]);

        res.status(200).json(latest);
    } catch (error) {
        res.status(500).json({
            message: "Failed to fetch latest monitoring status",
            error: error.message
        });
    }
};

exports.checkServiceHealth = checkServiceHealth;
