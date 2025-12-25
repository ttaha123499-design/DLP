import { useState, useEffect, useRef } from 'react';
import { Play, Pause, Download, Filter, AlertTriangle, CheckCircle, XCircle } from 'lucide-react';

export default function RealTimeLogs({ data }) {
  const [logs, setLogs] = useState([]);
  const [isPlaying, setIsPlaying] = useState(true);
  const [logLevel, setLogLevel] = useState('all');
  const [autoScroll, setAutoScroll] = useState(true);
  const logsEndRef = useRef(null);

  useEffect(() => {
    if (!data) return;

    const collectIncidents = (data?.incidents?.items || []).map(incident => ({
      id: incident.id || Date.now() + Math.random(),
      timestamp: incident.timestamp,
      level: getLogLevel(incident),
      source: incident.agentId,
      message: formatLogMessage(incident),
      category: incident.category,
      details: incident
    }));

    const collectClipboard = (data?.clipboardEvents || []).map(ev => ({
      id: ev.id || Date.now() + Math.random(),
      timestamp: ev.timestamp,
      level: ev.sensitive ? 'WARN' : 'INFO',
      source: ev.agentId,
      message: `[CLIPBOARD] ${ev.action || 'copy'} from ${ev.application || 'app'} (${ev.contentLength || 0} chars)`,
      category: 'CLIPBOARD',
      details: ev
    }));

    const collectScreens = (data?.screenshotEvents || []).map(ev => ({
      id: ev.id || Date.now() + Math.random(),
      timestamp: ev.timestamp,
      level: ev.blocked ? 'INFO' : 'WARN',
      source: ev.agentId,
      message: `[SCREENSHOT] ${ev.method || 'unknown'} on ${ev.machine || 'host'} ${ev.blocked ? 'blocked' : 'allowed'}`,
      category: 'SCREENSHOT',
      details: ev
    }));

    const collectUsb = (data?.usbEvents || []).map(ev => ({
      id: ev.id || Date.now() + Math.random(),
      timestamp: ev.timestamp || ev.receivedAt,
      level: (ev.decision || '').toLowerCase() === 'block' ? 'WARN' : 'INFO',
      source: ev.user || ev.device || 'usb',
      message: `[USB] ${ev.action || 'event'} ${ev.device || ''} (${ev.volume || ''}) decision=${ev.decision || 'pending'}`,
      category: 'USB',
      details: ev
    }));

    const collectBackend = (data?.backendLogs || []).map((line, idx) => ({
      id: `be-${idx}-${Date.now()}`,
      timestamp: Date.now(),
      level: (line || '').toLowerCase().includes('error') ? 'ERROR' : (line || '').toLowerCase().includes('warn') ? 'WARN' : 'INFO',
      source: 'backend',
      message: line,
      category: 'BACKEND',
      details: { raw: line }
    }));

    const newLogs = [...collectIncidents, ...collectClipboard, ...collectScreens, ...collectUsb, ...collectBackend];

    setLogs(prev => {
      const combined = [...newLogs, ...prev].slice(0, 150); // Keep last 150 logs
      return combined;
    });
  }, [data]);

  useEffect(() => {
    if (autoScroll && logsEndRef.current) {
      logsEndRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  }, [logs, autoScroll]);

  const filteredLogs = logs.filter(log => {
    if (logLevel === 'all') return true;
    return log.level === logLevel;
  });

  const getLogIcon = (level) => {
    switch(level) {
      case 'ERROR': return <XCircle size={14} color="#ef4444" />;
      case 'WARN': return <AlertTriangle size={14} color="#f59e0b" />;
      case 'INFO': return <CheckCircle size={14} color="#22c55e" />;
      default: return <CheckCircle size={14} color="#3b82f6" />;
    }
  };

  const getLogColor = (level) => {
    switch(level) {
      case 'ERROR': return '#fee2e2';
      case 'WARN': return '#fef3c7';
      case 'INFO': return '#f0f9ff';
      default: return '#f8fafc';
    }
  };

  const exportLogs = () => {
    const blob = new Blob([JSON.stringify(logs, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `dlp-logs-${new Date().toISOString()}.json`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  };

  return (
    <>
      {/* Control Bar */}
      <div className="panel" style={{ padding: '12px 24px' }}>
        <div style={{ 
          display: 'flex', 
          justifyContent: 'space-between',
          alignItems: 'center'
        }}>
          <div style={{ display: 'flex', gap: '16px', alignItems: 'center' }}>
            <button
              onClick={() => setIsPlaying(!isPlaying)}
              style={{
                padding: '6px 12px',
                background: isPlaying ? '#ef4444' : '#22c55e',
                color: 'white',
                border: 'none',
                borderRadius: '4px',
                display: 'flex',
                alignItems: 'center',
                gap: '6px',
                cursor: 'pointer'
              }}
            >
              {isPlaying ? <Pause size={14} /> : <Play size={14} />}
              {isPlaying ? 'Pause' : 'Play'}
            </button>
            
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <Filter size={14} />
              <select
                value={logLevel}
                onChange={(e) => setLogLevel(e.target.value)}
                style={{
                  padding: '4px 8px',
                  border: '1px solid #cbd5e1',
                  borderRadius: '4px',
                  fontSize: '12px'
                }}
              >
                <option value="all">All Levels</option>
                <option value="ERROR">Errors</option>
                <option value="WARN">Warnings</option>
                <option value="INFO">Info</option>
                <option value="DEBUG">Debug</option>
              </select>
            </div>
            
            <label style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '14px' }}>
              <input
                type="checkbox"
                checked={autoScroll}
                onChange={(e) => setAutoScroll(e.target.checked)}
                style={{ margin: 0 }}
              />
              Auto-scroll
            </label>
          </div>
          
          <button
            onClick={exportLogs}
            style={{
              padding: '6px 12px',
              background: '#3b82f6',
              color: 'white',
              border: 'none',
              borderRadius: '4px',
              display: 'flex',
              alignItems: 'center',
              gap: '6px',
              cursor: 'pointer',
              fontSize: '14px'
            }}
          >
            <Download size={14} />
            Export Logs
          </button>
        </div>
      </div>

      {/* Log Viewer */}
      <div className="panel" style={{ 
        padding: 0,
        background: '#0f172a',
        color: '#e2e8f0',
        fontFamily: 'Monaco, Consolas, monospace',
        fontSize: '12px'
      }}>
        <div style={{ 
          height: '600px',
          overflowY: 'auto',
          padding: '16px'
        }}>
          {filteredLogs.length === 0 ? (
            <div style={{ 
              textAlign: 'center', 
              color: '#64748b',
              padding: '40px'
            }}>
              No logs to display
            </div>
          ) : (
            filteredLogs.map((log, index) => (
              <div
                key={log.id}
                style={{
                  padding: '8px 12px',
                  marginBottom: '4px',
                  borderRadius: '4px',
                  background: getLogColor(log.level),
                  borderLeft: `4px solid ${
                    log.level === 'ERROR' ? '#ef4444' :
                    log.level === 'WARN' ? '#f59e0b' :
                    log.level === 'INFO' ? '#22c55e' : '#3b82f6'
                  }`
                }}
              >
                <div style={{ 
                  display: 'flex', 
                  alignItems: 'center',
                  gap: '8px',
                  marginBottom: '4px'
                }}>
                  {getLogIcon(log.level)}
                  <span style={{ 
                    fontWeight: 'bold',
                    color: log.level === 'ERROR' ? '#dc2626' :
                           log.level === 'WARN' ? '#92400e' :
                           log.level === 'INFO' ? '#166534' : '#1e40af'
                  }}>
                    {log.level}
                  </span>
                  <span style={{ color: '#94a3b8' }}>
                    {new Date(log.timestamp).toLocaleTimeString()}
                  </span>
                  <span style={{ color: '#0ea5e9', fontWeight: '500' }}>
                    [{log.source}]
                  </span>
                </div>
                <div style={{ 
                  color: '#0f172a',
                  marginLeft: '24px'
                }}>
                  {log.message}
                  {log.details?.description && (
                    <div style={{ 
                      marginTop: '4px',
                      padding: '4px 8px',
                      background: 'rgba(0,0,0,0.05)',
                      borderRadius: '3px',
                      fontSize: '11px'
                    }}>
                      Details: {log.details.description}
                    </div>
                  )}
                </div>
              </div>
            ))
          )}
          <div ref={logsEndRef} />
        </div>
      </div>

      {/* Stats Bar */}
      <div style={{ 
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))',
        gap: '12px'
      }}>
        <div className="panel" style={{ padding: '12px' }}>
          <p style={{ margin: 0, fontSize: '12px', color: '#64748b' }}>Total Logs</p>
          <h4 style={{ margin: '4px 0', color: '#0f172a' }}>{logs.length}</h4>
        </div>
        <div className="panel" style={{ padding: '12px' }}>
          <p style={{ margin: 0, fontSize: '12px', color: '#64748b' }}>Showing</p>
          <h4 style={{ margin: '4px 0', color: '#0f172a' }}>{filteredLogs.length}</h4>
        </div>
        <div className="panel" style={{ padding: '12px' }}>
          <p style={{ margin: 0, fontSize: '12px', color: '#64748b' }}>Errors</p>
          <h4 style={{ margin: '4px 0', color: '#ef4444' }}>
            {logs.filter(l => l.level === 'ERROR').length}
          </h4>
        </div>
        <div className="panel" style={{ padding: '12px' }}>
          <p style={{ margin: 0, fontSize: '12px', color: '#64748b' }}>Last Updated</p>
          <h4 style={{ margin: '4px 0', color: '#0f172a' }}>
            {logs[0] ? new Date(logs[0].timestamp).toLocaleTimeString() : 'N/A'}
          </h4>
        </div>
      </div>
    </>
  );
}

function getLogLevel(incident) {
  switch(incident.severity) {
    case 'critical':
    case 'high':
      return 'ERROR';
    case 'medium':
      return 'WARN';
    default:
      return 'INFO';
  }
}

function formatLogMessage(incident) {
  const action = incident.action || 'detected';
  const severity = incident.severity || 'unknown';
  
  return `[${action.toUpperCase()}] ${severity.toUpperCase()} ${incident.category || 'incident'} from ${incident.hostname || 'unknown host'}: ${incident.type || 'unknown type'}`;
}

// Fetch backend logs tail for live display
export async function fetchBackendLogsTail() {
  const res = await fetch('/api/logs/tail?lines=150');
  if (!res.ok) return [];
  const list = await res.json();
  return list.map((line, idx) => ({
    id: `log-${idx}-${Date.now()}`,
    timestamp: Date.now(),
    level: line.toLowerCase().includes('error') ? 'ERROR' : line.toLowerCase().includes('warn') ? 'WARN' : 'INFO',
    source: 'backend',
    message: line,
    category: 'BACKEND',
    details: { raw: line }
  }));
}