import axios from "axios";

// Centralized API configuration
const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || "http://localhost:5000/api",

  timeout: 15000,

  headers: {
    Accept: "application/json",
  },
});

// Centralized response error handling
api.interceptors.response.use(
  (response) => response,

  (error) => {
    if (axios.isCancel(error)) {
      return Promise.reject(error);
    }

    if (error.response) {
      const validationErrors = error.response.data?.errors;

      error.message =
        validationErrors?.[0]?.message ||
        error.response.data?.message ||
        "Something went wrong";
    } else if (error.code === "ECONNABORTED") {
      error.message = "Request timed out. Please try again.";
    } else if (error.request) {
      error.message = "Unable to connect to the server. Check your connection.";
    }

    return Promise.reject(error);
  },
);

export default api;
