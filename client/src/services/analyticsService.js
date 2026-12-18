import api from "./api";

// Retrieve dashboard analytics
export const getDashboardAnalytics = async (signal) => {
  const response = await api.get("/analytics", {
    signal,
  });

  return response.data.data;
};

// Check backend health
export const getServerHealth = async () => {
  const response = await api.get("/health");

  return response.data;
};
