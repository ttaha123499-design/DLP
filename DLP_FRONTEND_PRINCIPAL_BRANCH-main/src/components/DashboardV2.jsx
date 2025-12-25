import { useMemo, useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import client from '../api/client.js';
import {
  PieChart,
  Pie,
  Cell,
  Tooltip,
  Legend,
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Treemap
} from 'recharts';
import { RefreshCcw, Filter } from 'lucide-react';

const COLORS = ['#f97316', '#10b981', '#3b82f6', '#a855f7', '#eab308', '#ef4444', '#14b8a6', '#6366f1'];

function fetchPolicies() {
  return client.get('/api/policies/data-types').then(r => r.data ?? []);
}

function fetchEndpoints() {
  return client.get('/api/endpoints').then(r => r.data || []);
}

function fetchDashboardData(params) {
  const query = new URLSearchParams();
  if (params.year) query.append('year', params.year);
  if (params.month) query.append('month', params.month);
  if (params.eventType) query.append('eventType', params.eventType);
  if (params.resourceName) query.append('resourceName', params.resourceName);
  const qs = query.toString();
  const analyticsUrl = qs ? `/api/incidents/analytics?${qs}` : '/api/incidents/analytics';

  return Promise.all([
    client.get(analyticsUrl),               // 0 analytics incidents
    client.get('/api/incidents'),           // 1 raw incidents (all types)
    client.get('/api/file-scans'),          // 2 file scans
    client.get('/api/agent/clipboard-events'), // 3 clipboard
    client.get('/api/agent/screenshot-events'), // 4 screenshot
    client.get('/api/agent/usb-events'),    // 5 usb
    client.get('/api/incidents/email')      // 6 email incidents
  ]).then(([analyticsRes, incidentsRes, fileScansRes, clipboardRes, screenshotRes, usbRes, emailRes]) => ({
    analytics: analyticsRes.data,
    incidents: incidentsRes.data || [],
    fileScans: fileScansRes.data || [],
    clipboard: clipboardRes.data || [],
    screenshots: screenshotRes.data || [],
    usb: usbRes.data || [],
    emailIncidents: emailRes.data || []
  }));
}

export default function DashboardV2() {
  const [year, setYear] = useState('');
  const [month, setMonth] = useState('');
  const [eventType, setEventType] = useState('');
  const [resourceName, setResourceName] = useState('');
  const [selectedAgentId, setSelectedAgentId] = useState(''); // Filter by agent
  const [timeView, setTimeView] = useState('day'); // 'day' | 'hour'

  const { data: endpointsData } = useQuery({
    queryKey: ['endpoints-dashboard'],
    queryFn: fetchEndpoints,
    refetchInterval: 10000
  });

  const { data, isLoading, error, refetch, isRefetching } = useQuery({
    queryKey: ['dashboard-analytics-v2', year, month, eventType, resourceName, selectedAgentId],
    queryFn: () => fetchDashboardData({ year, month, eventType, resourceName }),
    refetchInterval: 5000
  });
  const { data: policiesData } = useQuery({
    queryKey: ['compliance-policies-dashboard'],
    queryFn: fetchPolicies,
    refetchInterval: 15000,
    refetchIntervalInBackground: true
  });

  const analytics = data?.analytics || {};
  
  // Filter analytics incidents by agent
  const filteredAnalytics = useMemo(() => {
    if (!selectedAgentId) return analytics;
    
    // Filter incidents by agent
    const filteredIncidents = (data?.incidents || []).filter(inc => inc.agentId === selectedAgentId);
    
    // Return filtered analytics
    return {
      ...analytics,
      totalEvents: filteredIncidents.length
    };
  }, [analytics, data?.incidents, selectedAgentId]);
  
  // Use filtered analytics for display
  const displayAnalytics = filteredAnalytics || analytics;
  
  const classification = useMemo(() => displayAnalytics.classificationByCategory || [], [displayAnalytics]);
  const boundary = useMemo(() => displayAnalytics.boundaryByElement || [], [displayAnalytics]);
  const eventsByDayIncidents = useMemo(() => displayAnalytics.eventsByDay || [], [displayAnalytics]);
  const topResources = useMemo(() => displayAnalytics.topResources || [], [displayAnalytics]);
  const filters = displayAnalytics.availableFilters || {};

  // Construire un flux global multi-canal avec filtre par agent
  const globalEvents = useMemo(() => {
    const events = [];

    (data?.fileScans || []).forEach(f => {
      events.push({
        source: 'FILE',
        ts: f.lastScannedAt,
        agent: f.agentId,
        machine: f.machineName,
        ref: f
      });
    });

    (data?.clipboard || []).forEach(e => {
      events.push({
        source: 'CLIPBOARD',
        ts: e.timestamp || e.receivedAt,
        agent: e.agentId,
        machine: e.application,
        ref: e
      });
    });

    (data?.screenshots || []).forEach(e => {
      events.push({
        source: 'SCREENSHOT',
        ts: e.timestamp || e.receivedAt,
        agent: e.agentId,
        machine: e.machine,
        ref: e
      });
    });

    (data?.usb || []).forEach(e => {
      events.push({
        source: 'USB',
        ts: e.timestamp || e.receivedAt,
        agent: e.user,
        machine: e.device,
        ref: e
      });
    });

    (data?.emailIncidents || []).forEach(e => {
      events.push({
        source: 'EMAIL',
        ts: e.timestamp,
        agent: e.agentId || e.from,
        machine: e.recipientDomain || e.to,
        ref: e
      });
    });

    let filtered = events.filter(e => e.ts);
    
    // Apply agent filter if selected
    if (selectedAgentId) {
      filtered = filtered.filter(e => e.agent === selectedAgentId);
    }
    
    return filtered.sort((a, b) => new Date(b.ts) - new Date(a.ts));
  }, [data, selectedAgentId]);

  const globalBySource = useMemo(() => {
    const counts = {};
    globalEvents.forEach(ev => {
      counts[ev.source] = (counts[ev.source] || 0) + 1;
    });
    return Object.entries(counts).map(([label, count]) => ({ label, count }));
  }, [globalEvents]);

  const globalByDay = useMemo(() => {
    const dayCounts = {};
    globalEvents.forEach(ev => {
      const d = new Date(ev.ts);
      if (isNaN(d.getTime())) return;
      const key = `${d.getFullYear()}-${(d.getMonth() + 1).toString().padStart(2, '0')}-${d.getDate().toString().padStart(2, '0')}`;
      dayCounts[key] = (dayCounts[key] || 0) + 1;
    });
    return Object.entries(dayCounts)
      .map(([day, count]) => ({ label: day, count }))
      .sort((a, b) => new Date(a.label) - new Date(b.label));
  }, [globalEvents]);

  const globalByHour = useMemo(() => {
    const hourCounts = {};
    globalEvents.forEach(ev => {
      const d = new Date(ev.ts);
      if (isNaN(d.getTime())) return;
      const key = `${d.getFullYear()}-${(d.getMonth() + 1).toString().padStart(2, '0')}-${d.getDate().toString().padStart(2, '0')} ${d.getHours().toString().padStart(2, '0')}:00`;
      hourCounts[key] = (hourCounts[key] || 0) + 1;
    });
    return Object.entries(hourCounts)
      .map(([hour, count]) => ({ label: hour, count }))
      .sort((a, b) => new Date(a.label) - new Date(b.label));
  }, [globalEvents]);

  const rulesByNorme = useMemo(() => {
    const categories = Array.isArray(policiesData) ? policiesData : [];
    return categories
      .map(cat => {
        const count = (cat.dataTypes || []).reduce((acc, dt) => acc + ((dt.rules || []).length), 0);
        return { label: cat.category, count };
      })
      .filter(c => c.count > 0);
  }, [policiesData]);

  const fileSensitivity = useMemo(() => {
    let scans = Array.isArray(data?.fileScans) ? data.fileScans : [];
    
    // Apply agent filter if selected
    if (selectedAgentId) {
      scans = scans.filter(s => s.agentId === selectedAgentId);
    }
    
    let sensitive = 0;
    let safe = 0;
    scans.forEach(s => {
      const hasDetection = !!(s.hasDetections || (s.detectionCount || 0) > 0);
      if (hasDetection) sensitive += 1;
      else safe += 1;
    });
    const result = [
      { label: 'Sensibles', count: sensitive },
      { label: 'Non sensibles', count: safe }
    ];
    return result.filter(r => r.count > 0);
  }, [data, selectedAgentId]);

  const emailStatusBreakdown = useMemo(() => {
    let emails = Array.isArray(data?.emailIncidents) ? data.emailIncidents : [];
    
    // Apply agent filter if selected
    if (selectedAgentId) {
      emails = emails.filter(e => (e.agentId || e.from) === selectedAgentId);
    }
    
    let blocked = 0;
    let allowed = 0;
    emails.forEach(e => {
      const status = (e.status || '').toUpperCase();
      if (status === 'BLOCKED') blocked += 1;
      else if (status === 'ALLOWED') allowed += 1;
    });
    const res = [
      { label: 'Bloqués', count: blocked },
      { label: 'Autorisés', count: allowed }
    ];
    return res.filter(r => r.count > 0);
  }, [data, selectedAgentId]);

  if (isLoading) return <div className="panel">Chargement du dashboard...</div>;
  if (error) return <div className="panel" style={{ color: '#ef4444' }}>Erreur de chargement</div>;

  return (
    <>
      <header className="page-header">
        <div>
          <h1 style={{ margin: 0 }}>Dashboard DLP</h1>
          <p style={{ margin: '6px 0 0', color: '#64748b' }}>Vue globale multi-événements (auto-refresh 5s)</p>
        </div>
        <div style={{ display: 'flex', gap: 10, alignItems: 'center', flexWrap: 'wrap' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <Filter size={16} style={{ color: '#64748b' }} />
            <select
              value={selectedAgentId}
              onChange={(e) => setSelectedAgentId(e.target.value)}
              style={{
                padding: '6px 12px',
                borderRadius: 6,
                border: '1px solid #cbd5e1',
                background: '#fff',
                color: '#1e293b',
                fontSize: '14px',
                cursor: 'pointer',
                minWidth: 200
              }}
            >
              <option value="">Toutes les machines</option>
              {(endpointsData || []).map(ep => (
                <option key={ep.agentId} value={ep.agentId}>
                  {ep.hostname || ep.agentId} {ep.status === 'Down' ? '(Offline)' : ''}
                </option>
              ))}
            </select>
          </div>
          <span className="badge green">Incidents: {filteredAnalytics?.totalEvents || 0}</span>
          <span className="badge blue">Événements globaux: {globalEvents.length}</span>
          <button
            onClick={() => refetch()}
            className="badge"
            style={{ display: 'inline-flex', alignItems: 'center', gap: 6, cursor: 'pointer', background: '#0ea5e9', color: '#fff' }}
          >
            <RefreshCcw size={14} /> {isRefetching ? 'Rafraîchissement...' : 'Rafraîchir'}
          </button>
        </div>
      </header>


      <section className="chart-row">
        <div className="panel" style={{ flex: 1, minHeight: 320 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <h3 className="panel-title" style={{ marginBottom: 0 }}>Nombre d'événements (global: incidents + files + clipboard + screenshots + usb)</h3>
            <div style={{ display: 'flex', gap: 8 }}>
              <button
                className={`badge ${timeView === 'day' ? 'blue' : ''}`}
                onClick={() => setTimeView('day')}
                style={{ cursor: 'pointer' }}
              >
                Par jour
              </button>
              <button
                className={`badge ${timeView === 'hour' ? 'blue' : ''}`}
                onClick={() => setTimeView('hour')}
                style={{ cursor: 'pointer' }}
              >
                Par heure
              </button>
            </div>
          </div>
          <ResponsiveContainer width="100%" height={260}>
            <AreaChart data={timeView === 'hour' ? globalByHour : globalByDay}>
              <defs>
                <linearGradient id="colorAreaGlobal" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#10b981" stopOpacity={0.5}/>
                  <stop offset="95%" stopColor="#10b981" stopOpacity={0}/>
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis
                dataKey="label"
                tickFormatter={(value) => timeView === 'hour' ? value.slice(5, 16) : value.slice(5)}
                height={60}
                angle={-20}
              />
              <YAxis />
              <Tooltip
                labelFormatter={(value) => value}
                formatter={(val) => [`${val} événements`, 'Total']}
              />
              <Area type="monotone" dataKey="count" stroke="#10b981" fillOpacity={1} fill="url(#colorAreaGlobal)" />
            </AreaChart>
          </ResponsiveContainer>
        </div>

        <div className="panel" style={{ flex: 1, minHeight: 320 }}>
          <h3 className="panel-title">Nombre d'événements par élément de stratégie (incidents)</h3>
          <ResponsiveContainer width="100%" height={260}>
            <PieChart>
              <Pie data={globalBySource} dataKey="count" nameKey="label" innerRadius={50} outerRadius={90} label>
                {globalBySource.map((entry, index) => (
                  <Cell key={entry.label} fill={COLORS[index % COLORS.length]} />
                ))}
              </Pie>
              <Tooltip />
              <Legend />
            </PieChart>
          </ResponsiveContainer>
        </div>
      </section>

      <section className="chart-row">
      <div className="panel" style={{ flex: 1 }}>
          <h3 className="panel-title">Derniers événements (global)</h3>
          <div style={{ maxHeight: 260, overflowY: 'auto' }}>
            <table className="table">
              <thead>
                <tr>
                  <th>Timestamp</th>
                  <th>Source</th>
                  <th>Détails</th>
                </tr>
              </thead>
              <tbody>
                {globalEvents.slice(0, 40).map((ev, idx) => (
                  <tr key={idx}>
                    <td style={{ fontSize: 12 }}>{new Date(ev.ts).toLocaleString()}</td>
                    <td>{ev.source}</td>
                    <td style={{ maxWidth: 280, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                      {JSON.stringify(ev.ref)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
        <div className="panel" style={{ flex: 1, minHeight: 320 }}>
          <h3 className="panel-title">Distribution des Règles de Détection par (catégorie)</h3>
          <ResponsiveContainer width="100%" height={260}>
            <PieChart>
              <Pie data={rulesByNorme} dataKey="count" nameKey="label" innerRadius={50} outerRadius={90} label>
                {rulesByNorme.map((entry, index) => (
                  <Cell key={entry.label} fill={COLORS[index % COLORS.length]} />
                ))}
              </Pie>
              <Tooltip />
              <Legend />
            </PieChart>
          </ResponsiveContainer>
        </div>
      </section>

      <section className="chart-row">
        <div className="panel" style={{ flex: 1, minHeight: 320 }}>
          <h3 className="panel-title">Répartition globale des fichiers (sensibles vs non sensibles)</h3>
          <ResponsiveContainer width="100%" height={260}>
            <PieChart>
              <Pie data={fileSensitivity} dataKey="count" nameKey="label" innerRadius={60} outerRadius={100} label>
                {fileSensitivity.map((entry, index) => (
                  <Cell key={entry.label} fill={COLORS[index % COLORS.length]} />
                ))}
              </Pie>
              <Tooltip />
              <Legend />
            </PieChart>
          </ResponsiveContainer>
        </div>

        <div className="panel" style={{ flex: 1, minHeight: 320 }}>
          <h3 className="panel-title">Distribution des Emails par Status</h3>
          <ResponsiveContainer width="100%" height={260}>
            <PieChart>
              <Pie data={emailStatusBreakdown} dataKey="count" nameKey="label" innerRadius={60} outerRadius={100} label>
                {emailStatusBreakdown.map((entry, index) => (
                  <Cell key={entry.label} fill={COLORS[index % COLORS.length]} />
                ))}
              </Pie>
              <Tooltip />
              <Legend />
            </PieChart>
          </ResponsiveContainer>
        </div>
      </section>
    </>
  );
}

const selectStyle = {
  padding: '10px 12px',
  borderRadius: 6,
  border: '1px solid #cbd5e1',
  minWidth: 200
};