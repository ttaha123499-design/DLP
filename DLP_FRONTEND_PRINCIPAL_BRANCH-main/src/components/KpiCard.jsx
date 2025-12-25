import { ArrowUpRight, ArrowDownRight } from 'lucide-react';

const trendIcon = delta => {
  if (!delta) return null;
  const isPositive = delta.includes('+') || delta.toLowerCase().includes('up');
  return isPositive ? <ArrowUpRight size={16} className="trend-up" /> : <ArrowDownRight size={16} className="trend-down" />;
};

export default function KpiCard({ title, value, delta, tone = 'green' }) {
  return (
    <div className="panel" style={{ minHeight: 140 }}>
      <p style={{ margin: 0, color: '#94a3b8', fontSize: 13 }}>{title}</p>
      <h2 style={{ margin: '10px 0 8px', fontSize: 30 }}>{value}</h2>
      {delta && (
        <div className={`badge ${tone}`} style={{ width: 'fit-content' }}>
          {trendIcon(delta)}
          <span>{delta}</span>
        </div>
      )}
    </div>
  );
}

