const Incident = require("../Models/Incident");
const Service = require("../Models/Service");


// GET ALL INCIDENTS
exports.getIncidents = async (req, res) => {

    try {

        const incidents = await Incident.find()
            .populate("serviceId", "serviceName serviceUrl")
            .sort({ createdAt: -1 });

        res.status(200).json(incidents);

    } catch (error) {

        res.status(500).json({
            message: error.message
        });

    }

};


// GET SINGLE INCIDENT
exports.getIncidentById = async (req, res) => {

    try {

        const incident = await Incident.findById(req.params.id)
            .populate("serviceId", "serviceName serviceUrl");

        if (!incident) {
            return res.status(404).json({
                message: "Incident not found"
            });
        }

        res.status(200).json(incident);

    } catch (error) {

        res.status(500).json({
            message: error.message
        });

    }

};


// CREATE INCIDENT
exports.createIncident = async (req, res) => {

    try {

        const {
            title,
            description,
            serviceId,
            severity,
            status
        } = req.body;

        if (!title || !serviceId) {
            return res.status(400).json({
                message: "Title and service are required"
            });
        }

        if (!mongooseIdValid(serviceId)) {
            return res.status(400).json({
                message: "Invalid service ID"
            });
        }

        const service = await Service.findById(serviceId);

        if (!service) {
            return res.status(404).json({
                message: "Service not found"
            });
        }

        const incident = await Incident.create({
            title,
            description,
            serviceId,
            severity,
            status,
            resolvedAt: status === "Resolved" ? new Date() : null
        });

        const populatedIncident = await Incident.findById(incident._id)
            .populate("serviceId", "serviceName serviceUrl");

        res.status(201).json({
            message: "Incident created successfully",
            incident: populatedIncident
        });

    } catch (error) {

        res.status(500).json({
            message: error.message
        });

    }

};


// UPDATE INCIDENT
exports.updateIncident = async (req, res) => {

    try {

        const allowedFields = [
            "title",
            "description",
            "serviceId",
            "severity",
            "status"
        ];

        const updateData = {};

        for (const field of allowedFields) {
            if (req.body[field] !== undefined) {
                updateData[field] = req.body[field];
            }
        }

        if (updateData.serviceId !== undefined) {

            if (!mongooseIdValid(updateData.serviceId)) {
                return res.status(400).json({
                    message: "Invalid service ID"
                });
            }

            const service = await Service.findById(updateData.serviceId);

            if (!service) {
                return res.status(404).json({
                    message: "Service not found"
                });
            }

        }

        if (updateData.status === "Resolved") {
            updateData.resolvedAt = new Date();
        } else if (updateData.status) {
            updateData.resolvedAt = null;
        }

        const incident = await Incident.findByIdAndUpdate(
            req.params.id,
            updateData,
            {
                new: true,
                runValidators: true
            }
        ).populate("serviceId", "serviceName serviceUrl");

        if (!incident) {
            return res.status(404).json({
                message: "Incident not found"
            });
        }

        res.status(200).json({
            message: "Incident updated successfully",
            incident
        });

    } catch (error) {

        res.status(500).json({
            message: error.message
        });

    }

};


// DELETE INCIDENT
exports.deleteIncident = async (req, res) => {

    try {

        const incident = await Incident.findByIdAndDelete(req.params.id);

        if (!incident) {
            return res.status(404).json({
                message: "Incident not found"
            });
        }

        res.status(200).json({
            message: "Incident deleted successfully"
        });

    } catch (error) {

        res.status(500).json({
            message: error.message
        });

    }

};


// Validate MongoDB ObjectId
const mongooseIdValid = (id) => {
    const mongoose = require("mongoose");
    return mongoose.Types.ObjectId.isValid(id);
};