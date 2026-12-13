import axios from "axios";

const API_URL = "http://localhost:5000/api/analytics";

export const getAnalytics = async () => {
  const response = await axios.get(API_URL);
  return response.data;
};

export const getResponseTimeHistory = async () => {
  const response = await axios.get(`${API_URL}/response-time`);
  return response.data;
};

export const getIncidentAnalytics = async () => {
  const response = await axios.get(`${API_URL}/incidents`);
  return response.data;
};
