const mongoose = require("mongoose");

const serviceSchema = new mongoose.Schema(
    {
        serviceName: {
            type: String,
            required: true,
            trim: true
        },

        serviceUrl: {
            type: String,
            required: true,
            trim: true
        },

        environment: {
            type: String,
            required: true,
            enum: ["Development", "Staging", "Production"]
        },

        description: {
            type: String,
            trim: true,
            default: ""
        },

        status: {
            type: String,
            enum: ["Active", "Inactive"],
            default: "Active"
        }
    },
    {
        timestamps: true
    }
);

const Service = mongoose.model("Service", serviceSchema);

module.exports = Service;