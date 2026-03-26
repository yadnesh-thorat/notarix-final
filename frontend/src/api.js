import axios from "axios";

const API = axios.create({
  baseURL: import.meta.env.DEV ? "http://localhost:5001/api" : "/api"
});

API.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem("token");
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

export default API;
