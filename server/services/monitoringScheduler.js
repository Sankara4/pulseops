const Service = require("../Models/Service");
const Settings = require("../Models/Settings");
const { checkServiceHealth } = require("../controllers/monitoringController");

let monitoringTimer = null;
let isMonitoring = false;

const runScheduledMonitoring = async () => {
    if (isMonitoring) {
        return;
    }

    isMonitoring = true;

    try {
        const settings = await Settings.findOne();
        if (settings?.maintenanceMode) {
            console.log("Maintenance mode active: Skipping scheduled checks.");
            return;
        }

        const services = await Service.find({ status: "Active" })
            .select("_id serviceName serviceUrl environment description status")
            .lean();

        console.log(`Monitoring started for ${services.length} services`);

        for (const service of services) {
            try {
                if (!service._id) continue;
                await checkServiceHealth(service);
            } catch (error) {
                console.error(`Monitoring failed for ${service.serviceName}:`, error.message);
            }
        }

        console.log("Monitoring completed");
    } catch (error) {
        console.error("Scheduled monitoring error:", error.message);
    } finally {
        isMonitoring = false;
    }
};

const startMonitoringScheduler = () => {
    if (monitoringTimer) {
        return;
    }

    const schedule = async () => {
        let interval = 60;

        try {
            const settings = await Settings.findOne();
            if (settings) {
                interval = settings.monitoringInterval || 60;
            }
        } catch (error) {
            console.error("Unable to load monitoring settings:", error.message);
        }

        await runScheduledMonitoring();

        monitoringTimer = setTimeout(schedule, interval * 1000);
    };

    schedule();
};

const stopMonitoringScheduler = () => {
    if (monitoringTimer) {
        clearTimeout(monitoringTimer);
        monitoringTimer = null;
    }
};

module.exports = {
    startMonitoringScheduler,
    stopMonitoringScheduler
};
