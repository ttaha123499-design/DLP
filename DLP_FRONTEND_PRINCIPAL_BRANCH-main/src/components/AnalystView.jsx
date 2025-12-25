import { useState } from 'react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, PieChart, Pie, Cell } from 'recharts';
import { Filter, Search, Download, AlertTriangle, FileText, Mail, Shield } from 'lucide-react';

const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042', '#8884d8'];

export default function AnalystView({ data }) {
  const [timeFilter, setTimeFilter] = useState('24h');
  const [severityFilter, setSeverityFilter] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [activeTab, setActiveTab] = useState('overview');
  
  const incidents = data?.incidents?.items || [];
  const emailStats = data?.emailStats || {};
  const policyStats = data?.policyStats || {};
  
  // Filter incidents
  const filteredIncidents = incidents.filter(inc => {
    if (severityFilter !== 'all' && inc.severity !== severityFilter) return false;
    if (searchQuery && !JSON.stringify(inc).toLowerCase().includes(searchQuery.toLowerCase())) {
      return false;
    }
    return true;
  });

  // Prepare chart data
  const severityData = Object.entries(
    filteredIncidents.reduce((acc, inc) => {
      const severity = inc.severity || 'unknown';
      acc[severity] = (acc[severity] || 0) + 1;
      return acc;
    }, {})
  ).map(([name, value]) => ({ name, value }));

  const categoryData = Object.entries(
    filteredIncidents.reduce((acc, inc) => {
      const category = inc.category || 'Other';
      acc[category] = (acc[category] || 0) + 1;
      return acc;
    }, {})
  ).map(([name, value]) => ({ name, value }));

  // Calculate statistics
  const totalIncidents = incidents.length;
  const blockedIncidents = incidents.filter(i => i.action === 'blocked').length;
  const allowedIncidents = incidents.filter(i => i.action === 'allowed').length;
  const averageResponseTime = calculateAverageResponseTime(incidents);

  // Email statistics
  const emailBlockRate = emailStats.totalIncidents 
    ? ((emailStats.blockedCount || 0) / emailStats.totalIncidents * 100).toFixed(1)
    : 0;

  // Top 5 agents with incidents
  const topAgents = Object.entries(
    incidents.reduce((acc, inc) => {
      acc[inc.agentId] = (acc[inc.agentId] || 0) + 1;
      return acc;
    }, {})
  )
    .sort((a, b) => b[1] - a[1])
    .slice(0, 5)
    .map(([agentId, count]) => ({ agentId, count }));

  return (
    <>
      {/* Filter Controls */}
      <div className="panel" style={{ padding: '16px 24px' }}>
        <div style={{ display: 'flex', gap: '16px', flexWrap: 'wrap', alignItems: 'center' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <Filter size={16} />
            <select 
              value={timeFilter}
              onChange={(e) => setTimeFilter(e.target.value)}
              style={{
                padding: '6px 12px',
                border: '1px solid #cbd5e1',
                borderRadius: '4px',
                background: 'white'
              }}
            >
              <option value="1h">Last Hour</option>
              <option value="24h">Last 24 Hours</option>
              <option value="7d">Last 7 Days</option>
              <option value="30d">Last 30 Days</option>
            </select>
          </div>
          
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <AlertTriangle size={16} />
            <select 
              value={severityFilter}
              onChange={(e) => setSeverityFilter(e.target.value)}
              style={{
                padding: '6px 12px',
                border: '1px solid #cbd5e1',
                borderRadius: '4px',
                background: 'white'
              }}
            >
              <option value="all">All Severities</option>
              <option value="critical">Critical</option>
              <option value="high">High</option>
              <option value="medium">Medium</option>
              <option value="low">Low</option>
            </select>
          </div>
          
          <div style={{ 
            flex: 1,
            position: 'relative',
            maxWidth: '400px'
          }}>
            <Search size={16} style={{
              position: 'absolute',
              left: '12px',
              top: '50%',
              transform: 'translateY(-50%)',
              color: '#94a3b8'
            }} />
            <input
              type="text"
              placeholder="Search incidents, hosts, or details..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              style={{
                width: '100%',
                padding: '8px 16px 8px 40px',
                border: '1px solid #cbd5e1',
                borderRadius: '8px',
                fontSize: '14px'
              }}
            />
          </div>
          
          <button
            style={{
              padding: '8px 16px',
              background: '#3b82f6',
              color: 'white',
              border: 'none',
              borderRadius: '6px',
              display: 'flex',
              alignItems: 'center',
              gap: '8px',
              cursor: 'pointer'
            }}
          >
            <Download size={16} />
            Export Report
          </button>
        </div>
      </div>

      {/* Analytics Tabs */}
      <div className="panel" style={{ padding: '16px 24px' }}>
        <div style={{ display: 'flex', gap: '8px', borderBottom: '1px solid #e2e8f0', paddingBottom: '12px' }}>
          {[
            { id: 'overview', label: 'Overview', icon: <BarChart size={16} /> },
            { id: 'email', label: 'Email DLP', icon: <Mail size={16} /> },
            { id: 'file', label: 'File DLP', icon: <FileText size={16} /> },
            { id: 'policies', label: 'Policies', icon: <Shield size={16} /> }
          ].map(tab => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              style={{
                padding: '8px 16px',
                background: activeTab === tab.id ? '#3b82f6' : 'transparent',
                color: activeTab === tab.id ? 'white' : '#64748b',
                border: 'none',
                borderRadius: '6px',
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                gap: '8px',
                fontSize: '14px'
              }}
            >
              {tab.icon}
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* Tab Content */}
      {activeTab === 'overview' && (
        <>
          {/* Key Metrics */}
          <div style={{ 
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
            gap: '16px',
            marginBottom: '24px'
          }}>
            <div className="panel">
              <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                <div style={{
                  width: '40px',
                  height: '40px',
                  borderRadius: '8px',
                  background: '#f0f9ff',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  color: '#0ea5e9'
                }}>
                  <AlertTriangle size={20} />
                </div>
                <div>
                  <p style={{ margin: 0, fontSize: '12px', color: '#64748b' }}>Total Incidents</p>
                  <h3 style={{ margin: '4px 0', color: '#0f172a' }}>{totalIncidents}</h3>
                </div>
              </div>
            </div>

            <div className="panel">
              <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                <div style={{
                  width: '40px',
                  height: '40px',
                  borderRadius: '8px',
                  background: '#fef2f2',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  color: '#ef4444'
                }}>
                  <Shield size={20} />
                </div>
                <div>
                  <p style={{ margin: 0, fontSize: '12px', color: '#64748b' }}>Blocked</p>
                  <h3 style={{ margin: '4px 0', color: '#0f172a' }}>{blockedIncidents}</h3>
                </div>
              </div>
            </div>

            <div className="panel">
              <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                <div style={{
                  width: '40px',
                  height: '40px',
                  borderRadius: '8px',
                  background: '#f0fdf4',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  color: '#22c55e'
                }}>
                  <FileText size={20} />
                </div>
                <div>
                  <p style={{ margin: 0, fontSize: '12px', color: '#64748b' }}>Avg Response Time</p>
                  <h3 style={{ margin: '4px 0', color: '#0f172a' }}>{averageResponseTime}</h3>
                </div>
              </div>
            </div>

            <div className="panel">
              <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                <div style={{
                  width: '40px',
                  height: '40px',
                  borderRadius: '8px',
                  background: '#fef3c7',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  color: '#f59e0b'
                }}>
                  <Mail size={20} />
                </div>
                <div>
                  <p style={{ margin: 0, fontSize: '12px', color: '#64748b' }}>Email Block Rate</p>
                  <h3 style={{ margin: '4px 0', color: '#0f172a' }}>{emailBlockRate}%</h3>
                </div>
              </div>
            </div>
          </div>

          {/* Analytics Charts */}
          <section className="chart-row">
            <div className="panel" style={{ flex: 1 }}>
              <h3 className="panel-title">Incidents by Severity</h3>
              <div style={{ height: '300px' }}>
                <BarChart width={500} height={300} data={severityData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="name" />
                  <YAxis />
                  <Tooltip />
                  <Legend />
                  <Bar dataKey="value" fill="#3b82f6" name="Incidents" />
                </BarChart>
              </div>
            </div>
            
            <div className="panel" style={{ flex: 1 }}>
              <h3 className="panel-title">Incidents by Category</h3>
              <div style={{ height: '300px' }}>
                <PieChart width={500} height={300}>
                  <Pie
                    data={categoryData}
                    cx="50%"
                    cy="50%"
                    labelLine={false}
                    label={({ name, percent }) => `${name}: ${(percent * 100).toFixed(0)}%`}
                    outerRadius={100}
                    fill="#8884d8"
                    dataKey="value"
                  >
                    {categoryData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </div>
            </div>
          </section>

          {/* Top Agents Table */}
          <div className="panel">
            <h3 className="panel-title">Top Agents by Incident Count</h3>
            <div style={{ overflowX: 'auto' }}>
              <table className="table">
                <thead>
                  <tr>
                    <th>Rank</th>
                    <th>Agent ID</th>
                    <th>Incidents</th>
                    <th>Blocked</th>
                    <th>Allowed</th>
                    <th>Status</th>
                  </tr>
                </thead>
                <tbody>
                  {topAgents.map((agent, index) => (
                    <tr key={agent.agentId}>
                      <td>#{index + 1}</td>
                      <td><code>{agent.agentId}</code></td>
                      <td>{agent.count}</td>
                      <td>{incidents.filter(i => i.agentId === agent.agentId && i.action === 'blocked').length}</td>
                      <td>{incidents.filter(i => i.agentId === agent.agentId && i.action === 'allowed').length}</td>
                      <td>
                        <span className={`badge ${
                          agent.count > 10 ? 'red' : agent.count > 5 ? 'amber' : 'green'
                        }`}>
                          {agent.count > 10 ? 'High Risk' : agent.count > 5 ? 'Medium Risk' : 'Low Risk'}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </>
      )}

      {activeTab === 'email' && (
        <div className="panel">
          <h3 className="panel-title">Email DLP Analytics</h3>
          <div style={{ 
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
            gap: '16px',
            marginBottom: '24px'
          }}>
            <div style={{ 
              padding: '16px',
              background: '#f0f9ff',
              borderRadius: '8px',
              borderLeft: '4px solid #0ea5e9'
            }}>
              <p style={{ margin: 0, color: '#64748b' }}>Total Emails Scanned</p>
              <h3 style={{ margin: '8px 0', color: '#0369a1' }}>
                {emailStats.totalIncidents || 0}
              </h3>
            </div>
            <div style={{ 
              padding: '16px',
              background: '#fef3c7',
              borderRadius: '8px',
              borderLeft: '4px solid #f59e0b'
            }}>
              <p style={{ margin: 0, color: '#64748b' }}>Emails Blocked</p>
              <h3 style={{ margin: '8px 0', color: '#92400e' }}>
                {emailStats.blockedCount || 0}
              </h3>
              <p style={{ margin: 0, fontSize: '12px', color: '#92400e' }}>
                Block rate: {emailBlockRate}%
              </p>
            </div>
            <div style={{ 
              padding: '16px',
              background: '#fef2f2',
              borderRadius: '8px',
              borderLeft: '4px solid #ef4444'
            }}>
              <p style={{ margin: 0, color: '#64748b' }}>External with Sensitive Data</p>
              <h3 style={{ margin: '8px 0', color: '#dc2626' }}>
                {emailStats.externalWithSensitiveCount || 0}
              </h3>
            </div>
            <div style={{ 
              padding: '16px',
              background: '#f0fdf4',
              borderRadius: '8px',
              borderLeft: '4px solid #22c55e'
            }}>
              <p style={{ margin: 0, color: '#64748b' }}>External Recipients</p>
              <h3 style={{ margin: '8px 0', color: '#166534' }}>
                {emailStats.externalRecipientsCount || 0}
              </h3>
            </div>
          </div>
          
          {emailStats.topBlockedDomains && Object.keys(emailStats.topBlockedDomains).length > 0 && (
            <div>
              <h4>Top Blocked Domains</h4>
              <div style={{ 
                display: 'flex', 
                flexWrap: 'wrap',
                gap: '8px',
                marginTop: '12px'
              }}>
                {Object.entries(emailStats.topBlockedDomains).map(([domain, count]) => (
                  <span
                    key={domain}
                    style={{
                      padding: '6px 12px',
                      background: '#fee2e2',
                      color: '#991b1b',
                      borderRadius: '20px',
                      fontSize: '14px'
                    }}
                  >
                    {domain}: {count}
                  </span>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {activeTab === 'file' && (
        <div className="panel">
          <h3 className="panel-title">File DLP Analytics</h3>
          <div style={{ 
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
            gap: '16px'
          }}>
            <div style={{ 
              padding: '16px',
              background: '#f0f9ff',
              borderRadius: '8px'
            }}>
              <p style={{ margin: 0, color: '#64748b', fontSize: '14px' }}>File Extensions Blocked</p>
              <h3 style={{ margin: '8px 0', color: '#0369a1' }}>
                {policyStats.blockedCount || 0}
              </h3>
            </div>
            <div style={{ 
              padding: '16px',
              background: '#fef3c7',
              borderRadius: '8px'
            }}>
              <p style={{ margin: 0, color: '#64748b', fontSize: '14px' }}>Policy Mode</p>
              <h3 style={{ margin: '8px 0', color: '#92400e' }}>
                {policyStats.mode || 'BLACKLIST'}
              </h3>
            </div>
            <div style={{ 
              padding: '16px',
              background: '#f0fdf4',
              borderRadius: '8px'
            }}>
              <p style={{ margin: 0, color: '#64748b', fontSize: '14px' }}>Policy Status</p>
              <h3 style={{ 
                margin: '8px 0', 
                color: policyStats.enabled ? '#166534' : '#dc2626'
              }}>
                {policyStats.enabled ? 'ENABLED' : 'DISABLED'}
              </h3>
            </div>
          </div>
          
          {/* File Extension Lists */}
          <div style={{ 
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))',
            gap: '24px',
            marginTop: '24px'
          }}>
            {policyStats.blockedExtensions && policyStats.blockedExtensions.length > 0 && (
              <div>
                <h4>Blocked Extensions ({policyStats.blockedExtensions.length})</h4>
                <div style={{ 
                  display: 'flex', 
                  flexWrap: 'wrap',
                  gap: '8px',
                  marginTop: '12px'
                }}>
                  {policyStats.blockedExtensions.slice(0, 20).map(ext => (
                    <span
                      key={ext}
                      style={{
                        padding: '4px 8px',
                        background: '#fee2e2',
                        color: '#991b1b',
                        borderRadius: '4px',
                        fontSize: '12px'
                      }}
                    >
                      {ext}
                    </span>
                  ))}
                </div>
              </div>
            )}
            
            {policyStats.allowedExtensions && policyStats.allowedExtensions.length > 0 && (
              <div>
                <h4>Allowed Extensions ({policyStats.allowedExtensions.length})</h4>
                <div style={{ 
                  display: 'flex', 
                  flexWrap: 'wrap',
                  gap: '8px',
                  marginTop: '12px'
                }}>
                  {policyStats.allowedExtensions.slice(0, 20).map(ext => (
                    <span
                      key={ext}
                      style={{
                        padding: '4px 8px',
                        background: '#f0fdf4',
                        color: '#166534',
                        borderRadius: '4px',
                        fontSize: '12px'
                      }}
                    >
                      {ext}
                    </span>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Detailed Incident Table */}
      <div className="panel">
        <h3 className="panel-title">
          Detailed Incidents ({filteredIncidents.length})
          <span style={{ 
            fontSize: '14px', 
            fontWeight: 'normal', 
            color: '#64748b',
            marginLeft: '12px'
          }}>
            Click any row for investigation details
          </span>
        </h3>
        <div style={{ overflowX: 'auto', maxHeight: '500px', overflowY: 'auto' }}>
          <table className="table" style={{ tableLayout: 'fixed' }}>
            <thead style={{ position: 'sticky', top: 0, background: 'white' }}>
              <tr>
                <th style={{ width: '180px' }}>Timestamp</th>
                <th style={{ width: '100px' }}>Agent</th>
                <th style={{ width: '120px' }}>Host</th>
                <th style={{ width: '100px' }}>Category</th>
                <th style={{ width: '80px' }}>Type</th>
                <th style={{ width: '80px' }}>Severity</th>
                <th style={{ width: '80px' }}>Action</th>
                <th>Details</th>
              </tr>
            </thead>
            <tbody>
              {filteredIncidents.map((inc, index) => (
                <tr 
                  key={`${inc.id}-${index}`}
                  style={{ cursor: 'pointer' }}
                  onClick={() => console.log('Investigate incident:', inc)}
                >
                  <td style={{ fontSize: '12px' }}>
                    {new Date(inc.timestamp).toLocaleString()}
                  </td>
                  <td><code>{inc.agentId}</code></td>
                  <td>{inc.hostname}</td>
                  <td>{inc.category || '—'}</td>
                  <td>{inc.type}</td>
                  <td>
                    <span style={{
                      color: inc.severity === 'critical' ? '#ef4444' : 
                             inc.severity === 'high' ? '#f97316' : 
                             inc.severity === 'medium' ? '#f59e0b' : '#22c55e'
                    }}>
                      {inc.severity?.toUpperCase()}
                    </span>
                  </td>
                  <td>
                    <span style={{
                      background: inc.action === 'blocked' ? '#ef4444' : 
                                 inc.action === 'alerted' ? '#f59e0b' : '#3b82f6',
                      color: '#fff',
                      padding: '2px 8px',
                      borderRadius: '4px',
                      fontSize: '12px',
                      display: 'inline-block'
                    }}>
                      {inc.action?.toUpperCase()}
                    </span>
                  </td>
                  <td style={{ 
                    fontSize: '12px',
                    color: '#64748b',
                    maxWidth: '300px',
                    overflow: 'hidden',
                    textOverflow: 'ellipsis',
                    whiteSpace: 'nowrap'
                  }}>
                    {inc.description || 'No additional details'}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </>
  );
}

// Helper functions
function calculateAverageResponseTime(incidents) {
  if (incidents.length === 0) return 'N/A';
  
  // This is a simplified calculation - in real app, you'd have timestamps
  const blockedIncidents = incidents.filter(i => i.action === 'blocked');
  if (blockedIncidents.length === 0) return 'N/A';
  
  // Mock average response time
  return '3m 18s';
}