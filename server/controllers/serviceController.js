const mongoose = require("mongoose");
const Service = require("../Models/Service");
const Monitoring = require("../Models/Monitoring");
const Incident = require("../Models/Incident");

// 1. Add New Service
const addService = async (req, res) => {
    try {
        const { serviceName, serviceUrl, environment, description, status } = req.body;

        const newService = new Service({
            serviceName,
            serviceUrl,
            environment,
            description,
            status
        });

        const savedService = await newService.save();

        res.status(201).json({
            message: "Service added successfully",
            service: savedService
        });
    } catch (error) {
        res.status(500).json({
            message: "Error adding service",
            error: error.message
        });
    }
};

// 2. Get All Services
const getServices = async (req, res) => {
    try {
        const services = await Service.find().sort({ createdAt: -1 });
        res.status(200).json(services);
    } catch (error) {
        res.status(500).json({
            message: "Error fetching services",
            error: error.message
        });
    }
};

// 3. Get Service By ID
const getServiceById = async (req, res) => {
    try {
        if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
            return res.status(400).json({ message: "Invalid service ID" });
        }

        const service = await Service.findById(req.params.id);

        if (!service) {
            return res.status(404).json({ message: "Service not found" });
        }

        res.status(200).json(service);
    } catch (error) {
        res.status(500).json({
            message: "Error fetching service",
            error: error.message
        });
    }
};

// 4. Update Service
const updateService = async (req, res) => {
    try {
        if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
            return res.status(400).json({ message: "Invalid service ID" });
        }

        const allowedFields = ["serviceName", "serviceUrl", "environment", "description", "status"];
        const updateData = {};

        for (const field of allowedFields) {
            if (req.body[field] !== undefined) {
                updateData[field] = req.body[field];
            }
        }

        const updatedService = await Service.findByIdAndUpdate(
            req.params.id,
            updateData,
            {
                new: true,
                runValidators: true
            }
        );

        if (!updatedService) {
            return res.status(404).json({ message: "Service not found" });
        }

        res.status(200).json({
            message: "Service updated successfully",
            service: updatedService
        });
    } catch (error) {
        res.status(500).json({
            message: "Error updating service",
            error: error.message
        });
    }
};

// 5. Delete Service (with cascade cleanup)
const deleteService = async (req, res) => {
    try {
        if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
            return res.status(400).json({ message: "Invalid service ID" });
        }

        const deletedService = await Service.findByIdAndDelete(req.params.id);

        if (!deletedService) {
            return res.status(404).json({ message: "Service not found" });
        }

        await Promise.all([
            Monitoring.deleteMany({ serviceId: req.params.id }),
            Incident.deleteMany({ serviceId: req.params.id })
        ]);

        res.status(200).json({
            message: "Service and related records deleted successfully"
        });
    } catch (error) {
        res.status(500).json({
            message: "Error deleting service",
            error: error.message
        });
    }
};

module.exports = {
    addService,
    getServices,
    getServiceById,
    updateService,
    deleteService
};
