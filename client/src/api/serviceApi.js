import axios from "axios";

const API_URL = "http://localhost:5000/api/services";

// GET
export const getServices = async () => {
  const response = await axios.get(API_URL);
  return response.data;
};

// POST
export const addService = async (serviceData) => {
  const response = await axios.post(API_URL, serviceData);
  return response.data;
};

// PUT
export const updateService = async (id, serviceData) => {
  const response = await axios.put(`${API_URL}/${id}`, serviceData);
  return response.data;
};

// DELETE
export const deleteService = async (id) => {
  const response = await axios.delete(`${API_URL}/${id}`);
  return response.data;
};

// GET BY ID
export const getServiceById = async (id) => {
  const response = await axios.get(`${API_URL}/${id}`);
  return response.data;
};