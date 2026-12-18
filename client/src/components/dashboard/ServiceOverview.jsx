import {
  Server,
  Database,
  ShieldCheck,
  Cloud,
  CreditCard,
  Network,
  Bell,
  Boxes,
  Globe,
  HardDrive,
  Layers,
} from "lucide-react";

const serviceIcons = {
  "Payment Service": CreditCard,
  "Authentication Service": ShieldCheck,
  "Database Service": Database,
  "API Gateway": Network,
  "Cloud Storage": Cloud,
  "Notification Service": Bell,
  "Kubernetes Cluster": Boxes,
  "Redis Cache": HardDrive,
  "DNS Service": Globe,
  "Load Balancer": Layers,
};

function ServiceOverview({ data = [] }) {
  return (
    <section className="card service-card">
      <div className="chart-header">
        <div>
          <h3 className="chart-title">Service Overview</h3>

          <p className="chart-description">Incident resolution by service</p>
        </div>

        <div className="chart-header-icon">
          <Server size={21} />
        </div>
      </div>

      {data.length === 0 ? (
        <div className="dashboard-empty">No service data available</div>
      ) : (
        <div className="service-list">
          {data.map((service) => {
            const Icon = serviceIcons[service.name] || Server;

            const resolutionPercentage =
              service.count > 0
                ? Math.round((service.resolved / service.count) * 100)
                : 0;

            const hasActiveIncidents = service.active > 0;

            return (
              <div className="service-item" key={service.name}>
                <div className="service-item-header">
                  <div className="service-info">
                    <div className="service-icon">
                      <Icon size={19} />
                    </div>

                    <div>
                      <h4>{service.name}</h4>

                      <p>
                        {service.resolved} of {service.count} resolved
                      </p>
                    </div>
                  </div>

                  <div
                    className={
                      hasActiveIncidents
                        ? "service-status service-warning"
                        : "service-status service-success"
                    }
                  >
                    <span className="service-dot" />

                    {hasActiveIncidents
                      ? `${service.active} active`
                      : "All resolved"}
                  </div>
                </div>

                <div className="service-progress-row">
                  <div
                    className="service-progress"
                    role="progressbar"
                    aria-label={`${service.name} resolution rate`}
                    aria-valuenow={resolutionPercentage}
                    aria-valuemin={0}
                    aria-valuemax={100}
                  >
                    <div
                      className="service-progress-fill"
                      style={{
                        width: `${resolutionPercentage}%`,
                        background:
                          resolutionPercentage === 100 ? "#34D399" : "#818CF8",
                      }}
                    />
                  </div>

                  <span className="service-percentage">
                    {resolutionPercentage}%
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
}

export default ServiceOverview;
