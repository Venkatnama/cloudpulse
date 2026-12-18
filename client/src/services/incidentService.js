import api from "./api";

// Get all incidents with optional filters
export const getIncidents = async (params = {}, signal) => {
  const response = await api.get("/incidents", {
    params,
    signal,
  });

  return response.data;
};

// Get individual incident
export const getIncidentById = async (id) => {
  const response = await api.get(`/incidents/${id}`);

  return response.data.data;
};

// Create incident
export const createIncident = async (incidentData) => {
  const response = await api.post("/incidents", incidentData);

  return response.data.data;
};

// Update incident
export const updateIncident = async (id, incidentData) => {
  const response = await api.patch(`/incidents/${id}`, incidentData);

  return response.data.data;
};

// Delete incident
export const deleteIncident = async (id) => {
  const response = await api.delete(`/incidents/${id}`);

  return response.data;
};

// Mark incident as resolved
export const resolveIncident = async (id, resolutionNotes) => {
  return updateIncident(id, {
    status: "Resolved",
    resolutionNotes,
  });
};

// Reopen incident
export const reopenIncident = async (id) => {
  return updateIncident(id, {
    status: "Open",
  });
};

// Start investigation
export const investigateIncident = async (id) => {
  return updateIncident(id, {
    status: "Investigating",
  });
};
