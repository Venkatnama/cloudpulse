import Incident from "../models/Incident.js";

// Generate dashboard analytics
export const getAnalytics = async () => {
  const now = new Date();

  // Calculate seven calendar days in IST
  const dayMs = 24 * 60 * 60 * 1000;
  const istOffset = 330 * 60 * 1000;

  const todayIST = new Date(now.getTime() + istOffset);

  const startDate = new Date(
    Date.UTC(
      todayIST.getUTCFullYear(),
      todayIST.getUTCMonth(),
      todayIST.getUTCDate(),
    ) -
      istOffset -
      6 * dayMs,
  );

  const [result] = await Incident.aggregate([
    {
      $facet: {
        // Overall statistics
        summary: [
          {
            $group: {
              _id: null,

              total: {
                $sum: 1,
              },

              open: {
                $sum: {
                  $cond: [{ $eq: ["$status", "Open"] }, 1, 0],
                },
              },

              investigating: {
                $sum: {
                  $cond: [{ $eq: ["$status", "Investigating"] }, 1, 0],
                },
              },

              resolved: {
                $sum: {
                  $cond: [{ $eq: ["$status", "Resolved"] }, 1, 0],
                },
              },

              activeCritical: {
                $sum: {
                  $cond: [
                    {
                      $and: [
                        { $eq: ["$severity", "Critical"] },
                        { $ne: ["$status", "Resolved"] },
                      ],
                    },
                    1,
                    0,
                  ],
                },
              },

              averageResolutionTime: {
                $avg: {
                  $cond: [
                    {
                      $and: [
                        { $eq: ["$status", "Resolved"] },
                        { $ne: ["$resolvedAt", null] },
                        { $gte: ["$resolvedAt", "$createdAt"] },
                      ],
                    },
                    {
                      $subtract: ["$resolvedAt", "$createdAt"],
                    },
                    null,
                  ],
                },
              },
            },
          },
        ],

        // Severity distribution
        severityDistribution: [
          {
            $group: {
              _id: "$severity",
              count: { $sum: 1 },
            },
          },
          {
            $project: {
              _id: 0,
              name: "$_id",
              count: 1,
            },
          },
        ],

        // Service-wise incident statistics
        serviceDistribution: [
          {
            $group: {
              _id: "$service",

              count: {
                $sum: 1,
              },

              resolved: {
                $sum: {
                  $cond: [{ $eq: ["$status", "Resolved"] }, 1, 0],
                },
              },

              active: {
                $sum: {
                  $cond: [{ $ne: ["$status", "Resolved"] }, 1, 0],
                },
              },
            },
          },
          {
            $project: {
              _id: 0,
              name: "$_id",
              count: 1,
              resolved: 1,
              active: 1,
            },
          },
          {
            $sort: {
              count: -1,
              name: 1,
            },
          },
        ],

        // Daily incident creation trends
        dailyTrends: [
          {
            $match: {
              createdAt: {
                $gte: startDate,
                $lte: now,
              },
            },
          },
          {
            $group: {
              _id: {
                $dateToString: {
                  format: "%Y-%m-%d",
                  date: "$createdAt",
                  timezone: "Asia/Kolkata",
                },
              },
              count: { $sum: 1 },
            },
          },
          {
            $sort: {
              _id: 1,
            },
          },
        ],

        // Latest status changes
        recentActivity: [
          {
            $unwind: "$history",
          },
          {
            $sort: {
              "history.changedAt": -1,
            },
          },
          {
            $limit: 10,
          },
          {
            $project: {
              _id: 0,
              incidentId: 1,
              title: 1,
              service: 1,
              severity: 1,
              status: "$history.status",
              changedAt: "$history.changedAt",
            },
          },
        ],
      },
    },
  ]);

  // Handle empty database
  const stats = result.summary[0] || {
    total: 0,
    open: 0,
    investigating: 0,
    resolved: 0,
    activeCritical: 0,
    averageResolutionTime: null,
  };

  // Calculate resolution rate
  const resolutionRate =
    stats.total > 0
      ? Number(((stats.resolved / stats.total) * 100).toFixed(2))
      : 0;

  // Convert milliseconds into minutes
  const mttr =
    stats.averageResolutionTime !== null
      ? Number((stats.averageResolutionTime / 60000).toFixed(2))
      : null;

  // Include severity levels with zero incidents
  const severityLevels = ["Critical", "High", "Medium", "Low"];

  const severityDistribution = severityLevels.map((level) => ({
    name: level,
    count:
      result.severityDistribution.find((item) => item.name === level)?.count ||
      0,
  }));

  // Include days with zero incidents
  const dailyTrends = Array.from({ length: 7 }, (_, index) => {
    const date = new Date(startDate.getTime() + index * dayMs + istOffset)
      .toISOString()
      .slice(0, 10);

    return {
      date,
      count: result.dailyTrends.find((item) => item._id === date)?.count || 0,
    };
  });

  return {
    overview: {
      totalIncidents: stats.total,
      openIncidents: stats.open,
      investigatingIncidents: stats.investigating,
      resolvedIncidents: stats.resolved,
      activeCriticalIncidents: stats.activeCritical,
      resolutionRate,
      mttrMinutes: mttr,
    },

    severityDistribution,

    serviceDistribution: result.serviceDistribution,

    dailyTrends,

    recentActivity: result.recentActivity,

    generatedAt: now.toISOString(),
  };
};
