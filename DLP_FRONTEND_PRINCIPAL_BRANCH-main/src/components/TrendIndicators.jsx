import { TrendingUp, TrendingDown, Minus } from 'lucide-react';

export default function TrendIndicators({ incidents }) {
  // Calculate trends (simplified)
  const lastHour = incidents.filter(inc => {
    const hourAgo = new Date(Date.now() - 60 * 60 * 1000);
    return new Date(inc.timestamp) > hourAgo;
  }).length;
  
  const previousHour = incidents.filter(inc => {
    const twoHoursAgo = new Date(Date.now() - 2 * 60 * 60 * 1000);
    const hourAgo = new Date(Date.now() - 60 * 60 * 1000);
    return new Date(inc.timestamp) > twoHoursAgo && new Date(inc.timestamp) <= hourAgo;
  }).length;
  
  const trend = lastHour > previousHour ? 'up' : lastHour < previousHour ? 'down' : 'stable';
  const changePercent = previousHour > 0 
    ? Math.abs((lastHour - previousHour) / previousHour * 100).toFixed(1)
    : '0.0';

  const indicators = [
    {
      title: 'Incident Volume',
      current: lastHour,
      previous: previousHour,
      trend,
      change: `${changePercent}%`,
      description: 'Last hour vs previous hour'
    },
    {
      title: 'Avg. Severity',
      current: 'Medium',
      trend: 'stable',
      description: 'Based on last 24h incidents'
    },
    {
      title: 'Response Time',
      current: '3m 18s',
      trend: 'down',
      description: 'Average time to action'
    }
  ];

  return (
    <div className="panel" style={{ flex: 1 }}>
      <h3 className="panel-title">Performance Trends</h3>
      <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
        {indicators.map((indicator, index) => (
          <div key={index} style={{ 
            display: 'flex', 
            justifyContent: 'space-between',
            alignItems: 'center',
            paddingBottom: '16px',
            borderBottom: index < indicators.length - 1 ? '1px solid #e2e8f0' : 'none'
          }}>
            <div>
              <p style={{ margin: '0 0 4px', color: '#64748b', fontSize: '14px' }}>
                {indicator.title}
              </p>
              <h3 style={{ margin: 0, color: '#0f172a' }}>
                {typeof indicator.current === 'number' 
                  ? indicator.current.toLocaleString() 
                  : indicator.current}
              </h3>
              <p style={{ margin: '4px 0 0', fontSize: '12px', color: '#64748b' }}>
                {indicator.description}
              </p>
            </div>
            
            <div style={{ textAlign: 'right' }}>
              <div style={{ 
                display: 'flex', 
                alignItems: 'center', 
                justifyContent: 'flex-end',
                gap: '4px',
                marginBottom: '4px'
              }}>
                {indicator.trend === 'up' && <TrendingUp size={16} color="#22c55e" />}
                {indicator.trend === 'stable' && <Minus size={16} color="#f59e0b" />}
                {indicator.trend === 'down' && <TrendingDown size={16} color="#ef4444" />}
                <span style={{
                  color: indicator.trend === 'up' ? '#22c55e' : 
                         indicator.trend === 'stable' ? '#f59e0b' : '#ef4444',
                  fontWeight: '500'
                }}>
                  {indicator.change || ''}
                </span>
              </div>
              {indicator.previous !== undefined && (
                <p style={{ margin: 0, fontSize: '12px', color: '#64748b' }}>
                  Prev: {indicator.previous}
                </p>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}