import { useQuery } from '@tanstack/react-query';
import client from '../api/client.js';
import EndpointPanel from './EndpointPanel.jsx';

function fetchEndpoints() {
  return client.get('/api/endpoints').then(r => r.data);
}

export default function Endpoints() {
  const { data, isLoading, error } = useQuery({ 
    queryKey: ['endpoints'], 
    queryFn: fetchEndpoints,
    refetchInterval: 3000 // Refresh every 3 seconds to update status more frequently
  });

  if (isLoading) return <div className="panel">Loading endpoints...</div>;
  if (error) {
    console.error('Error loading endpoints:', error);
    return (
      <div className="panel">
        <h3>Error loading endpoints</h3>
        <p style={{ color: '#ef4444' }}>{error.message || 'Failed to fetch endpoints from backend'}</p>
      </div>
    );
  }

  const endpoints = Array.isArray(data) ? data : [];

  return (
    <>
      <header className="page-header">
        <div>
          <h1>Endpoints</h1>
          <p style={{ margin: '6px 0 0', color: '#64748b' }}>All managed endpoints with agent installation status</p>
        </div>
        <div className="badge green">Backend synchronized</div>
      </header>

      {endpoints.length === 0 ? (
        <div className="panel">
          <h3>No endpoints found</h3>
          <p style={{ color: '#64748b' }}>
            No agents have registered yet. Make sure your agent is running and connected to the backend.
          </p>
        </div>
      ) : (
        <div className="kpi-grid">
          {endpoints.map(ep => (
            <EndpointPanel endpoint={ep} key={ep.agentId || ep.hostname} />
          ))}
        </div>
      )}

      <div className="panel">
        <h3 className="panel-title">Endpoints Table ({endpoints.length})</h3>
        <div style={{ overflowX: 'auto' }}>
          <table className="table">
            <thead>
              <tr>
                <th>Agent ID</th>
                <th>Hostname</th>
                <th>Owner</th>
                <th>Location</th>
                <th>Status</th>
                <th>Last Seen</th>
              </tr>
            </thead>
            <tbody>
              {endpoints.length === 0 ? (
                <tr>
                  <td colSpan="6" style={{ textAlign: 'center', padding: '20px', color: '#64748b' }}>
                    No endpoints registered. Start an agent to see it here.
                  </td>
                </tr>
              ) : (
                endpoints.map(ep => (
                  <tr key={ep.agentId || ep.hostname}>
                    <td style={{fontSize: '12px'}}>{ep.agentId || 'N/A'}</td>
                    <td><strong>{ep.hostname || 'Unknown'}</strong></td>
                    <td>{ep.owner || 'Unknown'}</td>
                    <td>{ep.location || 'N/A'}</td>
                    <td style={{color: ep.status === 'Healthy' ? '#22c55e' : ep.status === 'Down' ? '#ef4444' : ep.status === 'Risk detected' ? '#ef4444' : '#f59e0b'}}>{ep.status || 'Unknown'}</td>
                    <td>{ep.lastSeen || 'Never'}</td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </>
  );
}
