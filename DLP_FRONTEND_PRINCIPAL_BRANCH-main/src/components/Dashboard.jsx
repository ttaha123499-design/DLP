import KpiCard from './KpiCard.jsx';
import DetectionChart from './DetectionChart.jsx';
import ComplianceDonut from './ComplianceDonut.jsx';
import EndpointPanel from './EndpointPanel.jsx';
import PerformanceIndicators from './PerformanceIndicators.jsx';
import { kpis, incidentSeries, complianceBreakdown, endpointList } from '../data/mockData.js';

export default function Dashboard() {
  return (
    <>
      <header className="page-header">
        <div>
          <h1 style={{ margin: 0 }}>Security Intelligence</h1>
          <p style={{ margin: '6px 0 0', color: '#64748b' }}>
            Live heartbeat from every SRT agent with policy enforcement insights.
          </p>
        </div>
        <div className="badge green">Backend engine: synchronized 2 min ago</div>
      </header>

      <section className="kpi-grid">
        {kpis.map(card => (
          <KpiCard key={card.title} {...card} />
        ))}
      </section>

      <section className="chart-row">
        <DetectionChart data={incidentSeries} />
        <ComplianceDonut data={complianceBreakdown} />
      </section>

      <section className="chart-row">
        <div className="panel" style={{ flex: 1 }}>
          <h3 className="panel-title">Endpoints in focus</h3>
          <div className="endpoint-grid">
            {endpointList.map(item => (
              <EndpointPanel endpoint={item} key={item.hostname} />
            ))}
          </div>
        </div>
        <PerformanceIndicators />
      </section>
    </>
  );
}

