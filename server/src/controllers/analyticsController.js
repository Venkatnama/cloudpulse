import { getAnalytics } from "../services/analyticsService.js";

export const getDashboardAnalytics = async (req, res) => {
  const analytics = await getAnalytics();

  res.status(200).json({
    success: true,
    message: "Analytics retrieved successfully",
    data: analytics,
  });
};
