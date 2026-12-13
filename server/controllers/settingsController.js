const Settings = require("../Models/Settings");


// GET SETTINGS
exports.getSettings = async (req, res) => {

    try {

        let settings = await Settings.findOne();

        if (!settings) {

            settings = await Settings.create({});

        }

        res.status(200).json(settings);

    } catch (error) {

        res.status(500).json({
            message: error.message
        });

    }

};


// UPDATE SETTINGS
exports.updateSettings = async (req, res) => {

    try {

        const allowedFields = [
            "applicationName",
            "monitoringInterval",
            "requestTimeout",
            "emailNotifications",
            "maintenanceMode",
            "defaultEnvironment"
        ];

        const updateData = {};

        for (const field of allowedFields) {

            if (req.body[field] !== undefined) {

                updateData[field] = req.body[field];

            }

        }

        const settings = await Settings.findOneAndUpdate(
            {},
            {
                $set: updateData
            },
            {
                new: true,
                upsert: true,
                runValidators: true,
                setDefaultsOnInsert: true
            }
        );

        res.status(200).json({

            message: "Settings updated successfully",

            settings

        });

    } catch (error) {

        res.status(500).json({
            message: error.message
        });

    }

};