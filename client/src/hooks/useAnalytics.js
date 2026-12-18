import { useState, useEffect, useCallback, useRef } from "react";

import { getDashboardAnalytics } from "../services/analyticsService";

function useAnalytics() {
  const [analytics, setAnalytics] = useState(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState("");

  const controllerRef = useRef(null);

  const fetchAnalytics = useCallback(async () => {
    controllerRef.current?.abort();

    const controller = new AbortController();

    controllerRef.current = controller;

    try {
      setRefreshing(true);
      setError("");

      const data = await getDashboardAnalytics(controller.signal);

      if (!controller.signal.aborted) {
        setAnalytics(data);
      }
    } catch (err) {
      if (!controller.signal.aborted) {
        setError(err.message || "Failed to load analytics");
      }
    } finally {
      if (!controller.signal.aborted) {
        setLoading(false);
        setRefreshing(false);
      }
    }
  }, []);

  useEffect(() => {
    const initialLoad = setTimeout(fetchAnalytics, 0);

    const interval = setInterval(() => {
      if (!document.hidden) {
        fetchAnalytics();
      }
    }, 30000);

    return () => {
      clearTimeout(initialLoad);
      clearInterval(interval);
      controllerRef.current?.abort();
    };
  }, [fetchAnalytics]);

  return {
    analytics,
    loading,
    refreshing,
    error,
    refresh: fetchAnalytics,
  };
}

export default useAnalytics;
