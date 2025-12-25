import { ShieldCheck, AlertTriangle, CheckCircle2 } from 'lucide-react';

const indicators = [
  {
    title: 'Policy coverage',
    value: '87%',
    status: 'On track',
    icon: <ShieldCheck size={20} />,
    description: 'Policies synchronized across agents'
  },
  {
    title: 'Compliance drift',
    value: '3 outstanding',
    status: 'Action needed',
    icon: <AlertTriangle size={20} />,
    description: 'Pending remediation tasks for PCI scope'
  },
  {
    title: 'Endpoint hygiene',
    value: '94% trusted posture',
    status: 'Healthy',
    icon: <CheckCircle2 size={20} />,
    description: 'Integrity + tamper modules active'
  }
];

export default function PerformanceIndicators() {
  return (
    <div className="panel">
      <h3 className="panel-title">Security & compliance indicators</h3>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
        {indicators.map(item => (
          <div key={item.title} style={{ display: 'flex', gap: 14 }}>
            <div
              style={{
                width: 46,
                height: 46,
                borderRadius: 14,
                background: '#eef2ff',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                color: '#4338ca'
              }}
            >
              {item.icon}
            </div>
            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <h4 style={{ margin: 0 }}>{item.title}</h4>
                <strong>{item.value}</strong>
              </div>
              <p style={{ margin: '6px 0 0', color: '#94a3b8' }}>{item.description}</p>
              <span className="badge" style={{ background: '#e0e7ff', color: '#312e81', marginTop: 8, display: 'inline-block' }}>
                {item.status}
              </span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

