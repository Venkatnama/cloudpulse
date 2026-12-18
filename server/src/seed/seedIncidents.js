import "dotenv/config";
import mongoose from "mongoose";
import Incident from "../models/Incident.js";

const samples = [
  {
    title: "Database CPU Usage Exceeded 90%",
    service: "Database Service",
    severity: "High",
    status: "Resolved",
    daysAgo: 6,
    minutes: 35,
    resolution: "Optimized slow queries and reduced CPU usage.",
  },
  {
    title: "Authentication Token Expiration Error",
    service: "Authentication Service",
    severity: "Medium",
    status: "Resolved",
    daysAgo: 6,
    minutes: 22,
    resolution: "Corrected token expiration configuration.",
  },
  {
    title: "Redis Cache Memory Limit Exceeded",
    service: "Redis Cache",
    severity: "High",
    status: "Resolved",
    daysAgo: 5,
    minutes: 45,
    resolution: "Updated cache eviction policy.",
  },
  {
    title: "API Gateway Request Timeout",
    service: "API Gateway",
    severity: "Critical",
    status: "Resolved",
    daysAgo: 5,
    minutes: 68,
    resolution: "Restored upstream service connectivity.",
  },
  {
    title: "Email Notification Delivery Delay",
    service: "Notification Service",
    severity: "Low",
    status: "Resolved",
    daysAgo: 5,
    minutes: 18,
    resolution: "Cleared the pending notification queue.",
  },
  {
    title: "Cloud Storage Upload Failure",
    service: "Cloud Storage",
    severity: "Medium",
    status: "Resolved",
    daysAgo: 5,
    minutes: 32,
    resolution: "Corrected storage access permissions.",
  },
  {
    title: "Kubernetes Pod Crash Loop",
    service: "Kubernetes Cluster",
    severity: "Critical",
    status: "Resolved",
    daysAgo: 5,
    minutes: 85,
    resolution: "Rolled back the faulty deployment.",
  },
  {
    title: "Load Balancer Health Check Failure",
    service: "Load Balancer",
    severity: "High",
    status: "Resolved",
    daysAgo: 4,
    minutes: 42,
    resolution: "Corrected health check endpoint configuration.",
  },
  {
    title: "DNS Resolution Latency",
    service: "DNS Service",
    severity: "Low",
    status: "Resolved",
    daysAgo: 4,
    minutes: 15,
    resolution: "Refreshed DNS records and cache.",
  },
  {
    title: "Payment Service Webhook Failure",
    service: "Payment Service",
    severity: "High",
    status: "Resolved",
    daysAgo: 3,
    minutes: 52,
    resolution: "Restored webhook delivery configuration.",
  },
  {
    title: "Database Connection Pool Exhausted",
    service: "Database Service",
    severity: "Critical",
    status: "Resolved",
    daysAgo: 3,
    minutes: 76,
    resolution: "Released unused connections and optimized pooling.",
  },
  {
    title: "Login API Response Delay",
    service: "Authentication Service",
    severity: "Medium",
    status: "Resolved",
    daysAgo: 3,
    minutes: 28,
    resolution: "Optimized authentication queries.",
  },
  {
    title: "Storage Backup Completion Delay",
    service: "Cloud Storage",
    severity: "Low",
    status: "Resolved",
    daysAgo: 3,
    minutes: 25,
    resolution: "Rescheduled the backup workload.",
  },
  {
    title: "Container Memory Usage Warning",
    service: "Kubernetes Cluster",
    severity: "Medium",
    status: "Investigating",
    daysAgo: 3,
  },
  {
    title: "Notification Queue Processing Delay",
    service: "Notification Service",
    severity: "Low",
    status: "Open",
    daysAgo: 3,
  },
  {
    title: "Redis Replication Delay",
    service: "Redis Cache",
    severity: "Medium",
    status: "Investigating",
    daysAgo: 2,
  },
  {
    title: "API Gateway Rate Limit Warning",
    service: "API Gateway",
    severity: "High",
    status: "Investigating",
    daysAgo: 2,
  },
  {
    title: "SSL Certificate Renewal Warning",
    service: "Load Balancer",
    severity: "Medium",
    status: "Open",
    daysAgo: 2,
  },
  {
    title: "Database Backup Verification Failure",
    service: "Database Service",
    severity: "High",
    status: "Resolved",
    daysAgo: 1,
    minutes: 54,
    resolution: "Recreated and verified the backup.",
  },
  {
    title: "Payment Transaction Processing Delay",
    service: "Payment Service",
    severity: "Critical",
    status: "Investigating",
    daysAgo: 1,
  },
  {
    title: "Authentication Service Unavailable",
    service: "Authentication Service",
    severity: "Critical",
    status: "Open",
    daysAgo: 1,
  },
  {
    title: "Cloud Storage Increased Read Latency",
    service: "Cloud Storage",
    severity: "Medium",
    status: "Investigating",
    daysAgo: 1,
  },
  {
    title: "Kubernetes Node Disk Pressure",
    service: "Kubernetes Cluster",
    severity: "High",
    status: "Open",
    daysAgo: 0,
  },
  {
    title: "DNS Record Synchronization Delay",
    service: "DNS Service",
    severity: "Low",
    status: "Open",
    daysAgo: 0,
  },
];

const engineers = [
  "Nama Venkata Sai",
  "Arjun Kumar",
  "Priya Sharma",
  "Rahul Reddy",
  "Ananya Rao",
];

const MINUTE = 60 * 1000;
const DAY = 24 * 60 * MINUTE;
const IST_OFFSET = 330 * MINUTE;

const now = Date.now();

const todayStart = Math.floor((now + IST_OFFSET) / DAY) * DAY - IST_OFFSET;

function buildIncident(sample, index) {
  const incidentId = `DEMO-${String(index + 1).padStart(3, "0")}`;

  let createdTime =
    todayStart -
    sample.daysAgo * DAY +
    (8 * 60 + ((index * 47) % 660)) * MINUTE;

  if (sample.daysAgo === 0) {
    createdTime =
      todayStart +
      Math.floor((now - todayStart) * (index % 2 === 0 ? 0.45 : 0.8));
  }

  const createdAt = new Date(createdTime);

  const history = [
    {
      status: "Open",
      changedAt: createdAt,
    },
  ];

  let resolvedAt = null;
  let updatedAt = createdAt;

  if (sample.status !== "Open") {
    const investigationTime = new Date(createdTime + 5 * MINUTE);

    history.push({
      status: "Investigating",
      changedAt: investigationTime,
    });

    updatedAt = investigationTime;
  }

  if (sample.status === "Resolved") {
    resolvedAt = new Date(createdTime + sample.minutes * MINUTE);

    history.push({
      status: "Resolved",
      changedAt: resolvedAt,
    });

    updatedAt = resolvedAt;
  }

  return {
    incidentId,

    title: sample.title,

    description:
      `[DEMO] Monitoring detected ${sample.title.toLowerCase()} ` +
      `in ${sample.service}. The operations team is tracking ` +
      `this incident for demonstration purposes.`,

    service: sample.service,

    severity: sample.severity,

    status: sample.status,

    assignedTo:
      sample.status === "Open"
        ? "Unassigned"
        : engineers[index % engineers.length],

    resolutionNotes: sample.resolution || "",

    resolvedAt,

    history,

    createdAt,

    updatedAt,
  };
}

async function seedDatabase() {
  try {
    if (!process.env.MONGO_URI) {
      throw new Error("MONGO_URI is missing");
    }

    if (process.env.NODE_ENV === "production") {
      throw new Error("Sample data insertion is disabled in production");
    }

    await mongoose.connect(process.env.MONGO_URI, {
      serverSelectionTimeoutMS: 15000,
    });

    console.log("MongoDB connected successfully");

    console.log("Database:", mongoose.connection.name);

    if (mongoose.connection.name !== "cloudpulse") {
      throw new Error("Unexpected database. Expected cloudpulse.");
    }

    const documents = samples.map(buildIncident);

    // Validate all sample incidents before insertion
    for (const document of documents) {
      const incident = new Incident(document);
      await incident.validate();
    }

    console.log("Sample incidents validated:", documents.length);

    // Ensure unique incident ID index exists
    await Incident.init();

    // Insert only missing demonstration records
    const operations = documents.map((document) => ({
      updateOne: {
        filter: {
          incidentId: document.incidentId,
        },

        update: {
          $setOnInsert: document,
        },

        upsert: true,
      },
    }));

    const result = await Incident.collection.bulkWrite(operations, {
      ordered: true,
    });

    console.log("================================");

    console.log("CLOUDPULSE DEMO DATA");

    console.log("New incidents inserted:", result.upsertedCount);

    console.log("Existing demo records skipped:", result.matchedCount);

    console.log("Total incidents:", await Incident.countDocuments());

    console.log(
      "Open:",
      await Incident.countDocuments({
        status: "Open",
      }),
    );

    console.log(
      "Investigating:",
      await Incident.countDocuments({
        status: "Investigating",
      }),
    );

    console.log(
      "Resolved:",
      await Incident.countDocuments({
        status: "Resolved",
      }),
    );

    console.log("================================");

    console.log("Database seeding completed");
  } catch (error) {
    console.error("Seeding failed:", error.name);

    if (error.name !== "MongoParseError") {
      console.error(error.message);
    }

    process.exitCode = 1;
  } finally {
    await mongoose.disconnect();
  }
}

seedDatabase();
