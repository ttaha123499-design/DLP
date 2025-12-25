import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, Legend, CartesianGrid } from 'recharts';

export default function RiskHeatMap({ incidents }) {
  // Group incidents by hour
  const hourlyData = [];
  
  for (let hour = 0; hour < 24; hour++) {
    const hourIncidents = incidents.filter(inc => {
      const incidentHour = new Date(inc.timestamp).getHours();
      return incidentHour === hour;
    });
    
    hourlyData.push({
      hour: `${hour}:00`,
      critical: hourIncidents.filter(i => i.severity === 'critical').length,
      high: hourIncidents.filter(i => i.severity === 'high').length,
      medium: hourIncidents.filter(i => i.severity === 'medium').length,
      low: hourIncidents.filter(i => i.severity === 'low').length,
      total: hourIncidents.length
    });
  }

  // Prepare data for severity distribution
  const severityData = [
    { name: 'Critical', value: incidents.filter(i => i.severity === 'critical').length, color: '#ef4444' },
    { name: 'High', value: incidents.filter(i => i.severity === 'high').length, color: '#f97316' },
    { name: 'Medium', value: incidents.filter(i => i.severity === 'medium').length, color: '#f59e0b' },
    { name: 'Low', value: incidents.filter(i => i.severity === 'low').length, color: '#22c55e' }
  ].filter(item => item.value > 0);

  return (
    <div className="panel" style={{ flex: 1 }}>
      <h3 className="panel-title">Risk Distribution (Last 24h)</h3>
      
      <div style={{ 
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))',
        gap: '24px',
        marginTop: '20px'
      }}>
        
        {/* Hourly Incident Chart */}
        <div>
          <h4 style={{ margin: '0 0 16px', fontSize: '14px', color: '#64748b' }}>
            Incidents by Hour
          </h4>
          <div style={{ height: '250px' }}>
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={hourlyData}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} />
                <XAxis dataKey="hour" angle={-45} textAnchor="end" height={60} />
                <YAxis />
                <Tooltip 
                  formatter={(value) => [`${value} incidents`, 'Count']}
                  labelFormatter={(label) => `Hour: ${label}`}
                />
                <Legend />
                <Bar dataKey="low" stackId="a" fill="#22c55e" name="Low" />
                <Bar dataKey="medium" stackId="a" fill="#f59e0b" name="Medium" />
                <Bar dataKey="high" stackId="a" fill="#f97316" name="High" />
                <Bar dataKey="critical" stackId="a" fill="#ef4444" name="Critical" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Severity Distribution */}
        <div>
          <h4 style={{ margin: '0 0 16px', fontSize: '14px', color: '#64748b' }}>
            Severity Breakdown
          </h4>
          <div style={{ 
            display: 'flex', 
            flexDirection: 'column', 
            gap: '12px',
            marginTop: '8px'
          }}>
            {severityData.map((item, index) => (
              <div key={item.name} style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                <div style={{ 
                  width: '12px', 
                  height: '12px', 
                  borderRadius: '2px',
                  background: item.color 
                }} />
                <div style={{ flex: 1 }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                    <span style={{ fontSize: '14px', color: '#0f172a' }}>{item.name}</span>
                    <span style={{ fontSize: '14px', fontWeight: '600', color: '#0f172a' }}>
                      {item.value}
                    </span>
                  </div>
                  <div style={{ 
                    height: '6px',
                    background: '#e2e8f0',
                    borderRadius: '3px',
                    marginTop: '4px',
                    overflow: 'hidden'
                  }}>
                    <div style={{
                      height: '100%',
                      width: `${(item.value / Math.max(...severityData.map(d => d.value)) * 100)}%`,
                      background: item.color,
                      borderRadius: '3px'
                    }}></div>
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* Risk Summary Stats */}
          <div style={{ 
            marginTop: '24px',
            padding: '16px',
            background: '#f8fafc',
            borderRadius: '8px'
          }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div>
                <p style={{ margin: 0, fontSize: '12px', color: '#64748b' }}>Total Incidents</p>
                <h3 style={{ margin: '4px 0', color: '#0f172a' }}>{incidents.length}</h3>
              </div>
              <div style={{ textAlign: 'right' }}>
                <p style={{ margin: 0, fontSize: '12px', color: '#64748b' }}>Risk Level</p>
                <h3 style={{ 
                  margin: '4px 0', 
                  color: severityData[0]?.color || '#64748b'
                }}>
                  {severityData[0]?.name || 'None'}
                </h3>
              </div>
            </div>
          </div>
        </div>

      </div>

      {/* Heat Map Legend */}
      <div style={{ 
        display: 'flex', 
        justifyContent: 'center', 
        gap: '24px',
        marginTop: '24px',
        paddingTop: '16px',
        borderTop: '1px solid #e2e8f0',
        fontSize: '12px'
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
          <div style={{ 
            width: '20px', 
            height: '20px', 
            background: '#22c55e',
            borderRadius: '4px'
          }}></div>
          <span>Low</span>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
          <div style={{ 
            width: '20px', 
            height: '20px', 
            background: '#f59e0b',
            borderRadius: '4px'
          }}></div>
          <span>Medium</span>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
          <div style={{ 
            width: '20px', 
            height: '20px', 
            background: '#f97316',
            borderRadius: '4px'
          }}></div>
          <span>High</span>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
          <div style={{ 
            width: '20px', 
            height: '20px', 
            background: '#ef4444',
            borderRadius: '4px'
          }}></div>
          <span>Critical</span>
        </div>
      </div>
    </div>
  );
}