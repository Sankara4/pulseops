import axios from "axios";

const API_URL = "http://localhost:5000/api/incidents";

export const getIncidents = async () => {
  const response = await axios.get(API_URL);
  return response.data;
};

export const createIncident = async (incidentData) => {
  const response = await axios.post(API_URL, incidentData);
  return response.data;
};

export const updateIncident = async (id, incidentData) => {
  const response = await axios.put(`${API_URL}/${id}`, incidentData);
  return response.data;
};

export const deleteIncident = async (id) => {
  const response = await axios.delete(`${API_URL}/${id}`);
  return response.data;
};
