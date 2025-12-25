const statusTone = status => {
  if (!status) return 'red';
  const statusLower = status.toLowerCase();
  if (statusLower.includes('down') || statusLower.includes('risk')) return 'red';
  if (statusLower.includes('maintenance')) return 'amber';
  return 'green';
};

function formatLastSeen(lastSeen) {
  if (!lastSeen) return 'Never';
  try {
    const date = new Date(lastSeen);
    const now = new Date();
    const diffSeconds = Math.floor((now - date) / 1000);
    
    if (diffSeconds < 60) return `${diffSeconds}s ago`;
    if (diffSeconds < 3600) return `${Math.floor(diffSeconds / 60)}m ago`;
    if (diffSeconds < 86400) return `${Math.floor(diffSeconds / 3600)}h ago`;
    return date.toLocaleString();
  } catch {
    return lastSeen;
  }
}

export default function EndpointPanel({ endpoint }) {
  const isDown = endpoint.status === 'Down';
  
  return (
    <div className="panel" style={{ minHeight: 160 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
        <div>
          <h3 style={{ margin: 0 }}>{endpoint.hostname || 'Unknown'}</h3>
          <p style={{ margin: '4px 0 0', color: '#94a3b8' }}>{endpoint.owner || 'Unknown'}</p>
        </div>
        <span className={`badge ${statusTone(endpoint.status)}`} style={{
          backgroundColor: isDown ? '#ef4444' : undefined,
          color: isDown ? '#fff' : undefined
        }}>
          {endpoint.status || 'Unknown'}
        </span>
      </div>
      <p style={{ margin: '12px 0 0', color: '#94a3b8', fontSize: '13px' }}>
        <strong>{endpoint.location || 'N/A'}</strong> · Last seen {formatLastSeen(endpoint.lastSeen)}
      </p>
      <p style={{ margin: '8px 0 0', color: '#64748b', fontSize: '12px' }}>
        Agent: <code style={{background: '#1e293b', padding: '2px 4px', borderRadius: '3px'}}>{endpoint.agentId || 'N/A'}</code>
      </p>
    </div>
  );
}

