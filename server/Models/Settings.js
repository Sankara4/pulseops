const mongoose = require("mongoose");

const settingsSchema = new mongoose.Schema(
    {
        applicationName: {
            type: String,
            default: "PulseOps"
        },

        monitoringInterval: {
            type: Number,
            default: 60,
            min: 15
        },

        requestTimeout: {
            type: Number,
            default: 10000,
            min: 1000
        },

        emailNotifications: {
            type: Boolean,
            default: false
        },

        maintenanceMode: {
            type: Boolean,
            default: false
        },

        defaultEnvironment: {
            type: String,
            enum: ["Production", "Development", "Staging"],
            default: "Production"
        }
    },
    {
        timestamps: true
    }
);

module.exports = mongoose.model("Settings", settingsSchema);