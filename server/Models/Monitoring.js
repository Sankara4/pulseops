const mongoose = require("mongoose");

const monitoringSchema = new mongoose.Schema(
    {
        serviceId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Service",
            required: true,
            index: true
        },

        status: {
            type: String,
            enum: ["Up", "Down"],
            required: true
        },

        statusCode: {
            type: Number,
            default: null
        },

        responseTime: {
            type: Number,
            default: null
        },

        errorMessage: {
            type: String,
            default: ""
        },

        checkedAt: {
            type: Date,
            default: Date.now,
            index: true
        }
    },
    {
        timestamps: true
    }
);

monitoringSchema.index({ serviceId: 1, checkedAt: -1 });

module.exports = mongoose.model("Monitoring", monitoringSchema);