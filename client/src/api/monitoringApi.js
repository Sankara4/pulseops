import axios from "axios";

const API_URL = "http://localhost:5000/api/monitoring";

// Get complete monitoring history
export const getMonitoringHistory = async () => {
    const response = await axios.get(API_URL);
    return response.data;
};

// Get latest monitoring status of all services
export const getLatestMonitoring = async () => {
    const response = await axios.get(`${API_URL}/latest`);
    return response.data;
};

// Get monitoring history for a particular service
export const getServiceMonitoring = async (serviceId) => {
    const response = await axios.get(
        `${API_URL}/service/${serviceId}`
    );
    return response.data;
};

// Run monitoring manually
export const runMonitoring = async () => {
    const response = await axios.post(`${API_URL}/run`);
    return response.data;
};