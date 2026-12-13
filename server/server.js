require("dotenv").config();

const express = require("express");
const cors = require("cors");

const connectDB = require("./config/db");

const serviceRoutes = require("./routes/serviceRoutes");
const monitoringRoutes = require("./routes/monitoringRoutes");
const incidentRoutes = require("./routes/incidentRoutes");
const analyticsRoutes = require("./routes/analyticsRoutes");
const settingsRoutes = require("./routes/settingsRoutes");

const {
    startMonitoringScheduler
} = require("./services/monitoringScheduler");

const app = express();

// Middleware
app.use(cors());
app.use(express.json());

// API Routes
app.use("/api/services", serviceRoutes);
app.use("/api/monitoring", monitoringRoutes);
app.use("/api/incidents", incidentRoutes);
app.use("/api/analytics", analyticsRoutes);
app.use("/api/settings", settingsRoutes);

// Test Route
app.get("/", (req, res) => {
    res.send("PulseOps Backend is Running!");
});

const PORT = process.env.PORT || 5000;

const startServer = async () => {
    try {
        await connectDB();

        app.listen(PORT, () => {
            console.log(`Server running on port ${PORT}`);
            startMonitoringScheduler();
        });

    } catch (error) {
        console.error("Server startup failed:", error.message);
        process.exit(1);
    }
};

startServer();