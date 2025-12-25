import { useState, useMemo } from 'react';
import { useQuery } from '@tanstack/react-query';
import client from '../api/client.js';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, Legend } from 'recharts';

function fetchAllEvents() {
  return Promise.all([
    client.get('/api/incidents'),                    // incidents principaux (sans fichiers)
    client.get('/api/agent/clipboard-events'),
    client.get('/api/agent/screenshot-events'),
    client.get('/api/agent/usb-events'),
    client.get('/api/incidents/email')
  ]).then(([incidentsRes, clipboardRes, screenshotRes, usbRes, emailRes]) => ({
    incidents: incidentsRes.data || [],
    clipboard: clipboardRes.data || [],
    screenshots: screenshotRes.data || [],
    usb: usbRes.data || [],
    email: emailRes.data || []
  }));
}

const COLORS = ['#f97316', '#10b981', '#3b82f6', '#a855f7', '#eab308', '#ef4444', '#14b8a6', '#6366f1'];

export default function Incidents() {
  const [page, setPage] = useState(0);
  const [pageSize, setPageSize] = useState(20);
  const [severityFilter, setSeverityFilter] = useState('ALL');
  const [typeFilter, setTypeFilter] = useState('ALL');
  const [search, setSearch] = useState('');

  const { data, isLoading, error } = useQuery({
    queryKey: ['incidents-all'],
    queryFn: fetchAllEvents,
    refetchInterval: 7000,
    refetchIntervalInBackground: true
  });

  const itemsRaw = useMemo(() => {
    const res = [];
    // Incidents principaux exclus (demande utilisateur)

    (data?.clipboard || []).forEach(e => {
      res.push({
        source: 'CLIPBOARD',
        timestamp: e.timestamp || e.receivedAt,
        user: e.user || e.agentId || '—',
        machine: e.machine || e.application || '—',
        action: e.action || 'copy',
        type: 'CLIPBOARD',
        category: e.contentType || e.policy || '—',
        destination: e.application || '—',
        sourceIp: e.sourceIp || '—',
        agentId: e.agentId || '—',
        severity: (e.severity || 'info').toLowerCase(),
        actionLabel: e.status || e.action || 'copy',
        detail: e.content || e.contentPreview || '—',
        raw: e
      });
    });

    (data?.screenshots || []).forEach(e => {
      res.push({
        source: 'SCREENSHOT',
        timestamp: e.timestamp || e.receivedAt,
        user: e.user || e.agentId || '—',
        machine: e.machine || '—',
        action: e.method || 'capture',
        type: 'SCREENSHOT',
        category: e.application || e.policy || '—',
        destination: e.windowTitle || e.machine || '—',
        sourceIp: e.sourceIp || '—',
        agentId: e.agentId || '—',
        severity: (e.severity || 'info').toLowerCase(),
        actionLabel: e.status || (e.blocked ? 'blocked' : 'allowed'),
        detail: e.comment || e.notes || '—',
        raw: e
      });
    });

    (data?.usb || []).forEach(e => {
      res.push({
        source: 'USB',
        timestamp: e.timestamp || e.receivedAt,
        user: e.user || e.agentId || '—',
        machine: e.host || e.device || '—',
        action: e.action || 'usb',
        type: 'USB',
        category: e.deviceClass || '—',
        destination: e.device || '—',
        sourceIp: e.host || '—',
        agentId: e.user || e.agentId || '—',
        severity: (e.severity || 'info').toLowerCase(),
        actionLabel: e.status || e.action || 'usb',
        detail: e.vendor || e.product || '—',
        raw: e
      });
    });

    (data?.email || []).forEach(e => {
      res.push({
        source: 'EMAIL',
        timestamp: e.timestamp,
        user: e.from || e.agentId || '—',
        machine: e.agentId || e.machine || '—',
        action: e.status || 'email',
        type: 'EMAIL',
        destination: e.to || e.recipientDomain || '—',
        sourceIp: e.from || '—',
        agentId: e.agentId || '—',
        severity: e.hasSensitiveData ? 'high' : (e.severity || 'medium').toLowerCase(),
        actionLabel: e.status || 'email',
        detail: e.summary || e.subject || '—',
        raw: e
      });
    });

    return res.filter(r => r.timestamp);
  }, [data]);

  const filtered = useMemo(() => {
    const term = search.trim().toLowerCase();
    return itemsRaw.filter(it => {
      const sevOk = severityFilter === 'ALL' || (it.severity || '').toLowerCase() === severityFilter.toLowerCase();
      const typeOk = typeFilter === 'ALL' || (it.type || '—') === typeFilter;
      const matchesTerm =
        term === '' ||
        (it.user || '').toLowerCase().includes(term) ||
        (it.machine || '').toLowerCase().includes(term) ||
        (it.action || '').toLowerCase().includes(term) ||
        (it.type || '').toLowerCase().includes(term) ||
        (it.destination || '').toLowerCase().includes(term) ||
        (it.agentId || '').toLowerCase().includes(term) ||
        (it.detail || '').toLowerCase().includes(term);
      return sevOk && typeOk && matchesTerm;
    });
  }, [itemsRaw, severityFilter, typeFilter, search]);

  const pagedItems = useMemo(() => {
    const start = page * pageSize;
    return filtered.slice(start, start + pageSize);
  }, [filtered, page, pageSize]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / pageSize));
  const totalElements = filtered.length;

  const chartData = useMemo(() => {
    const hourCounts = {};
    itemsRaw.forEach(it => {
      const hour = it.timestamp ? new Date(it.timestamp).getHours() : '—';
      const key = `${hour}h`;
      hourCounts[key] = (hourCounts[key] || 0) + 1;
    });
    return Object.entries(hourCounts).map(([hour, count]) => ({ hour, count }));
  }, [itemsRaw]);

  const categoryBreakdown = useMemo(() => {
    const breakdown = {};
    itemsRaw.forEach(it => {
      const cat = it.type || 'Unknown';
      breakdown[cat] = (breakdown[cat] || 0) + 1;
    });
    return Object.entries(breakdown).map(([category, count]) => ({ category, count }));
  }, [itemsRaw]);

  const globalEvents = useMemo(() => {
    return itemsRaw
      .map(it => ({ source: it.source, ts: it.timestamp, ref: it.raw }))
      .filter(e => e.ts)
      .sort((a, b) => new Date(b.ts) - new Date(a.ts));
  }, [itemsRaw]);

  const globalBySource = useMemo(() => {
    const counts = {};
    globalEvents.forEach(ev => {
      counts[ev.source] = (counts[ev.source] || 0) + 1;
    });
    return Object.entries(counts).map(([label, count]) => ({ label, count }));
  }, [globalEvents]);

  if (isLoading) return <div className="panel"><p>Loading incidents...</p></div>;
  if (error) return <div className="panel"><p style={{color: '#ef4444'}}>Error loading incidents</p></div>;

  return (
    <>
      <header className="page-header">
        <div>
          <h1>Incidents</h1>
          <p style={{ margin: '6px 0 0', color: '#64748b' }}>Violations et détections DLP détaillées (auto-refresh)</p>
        </div>
        <div style={{ display: 'flex', gap: 8 }}>
          <div className="badge green">Incidents: {totalElements}</div>
          <div className="badge blue">Événements globaux: {globalEvents.length}</div>
        </div>
      </header>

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

      
      </section>

      <div className="panel" style={{ marginBottom: 12 }}>
        <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap', alignItems: 'center' }}>
          <input
            type="text"
            placeholder="Recherche (user, machine, action, type, catégorie, détail)"
            value={search}
            onChange={(e) => { setPage(0); setSearch(e.target.value); }}
            style={{ padding: '8px 10px', minWidth: 260, borderRadius: 6, border: '1px solid #cbd5e1' }}
          />
          <label>Sévérité:</label>
          <select value={severityFilter} onChange={(e) => setSeverityFilter(e.target.value)}>
            {['ALL','critical','high','medium','low','info','—'].map(v => <option key={v} value={v}>{v}</option>)}
          </select>
          <label>Type:</label>
          <select value={typeFilter} onChange={(e) => setTypeFilter(e.target.value)}>
            {['ALL', ...Array.from(new Set(itemsRaw.map(it => it.type || '—')))].map(v => <option key={v} value={v}>{v}</option>)}
          </select>
        </div>
      </div>

      <div className="panel">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <h3 className="panel-title">Incidents (page {page + 1}/{totalPages})</h3>
          <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
            <label style={{ fontSize: 13, color: '#64748b' }}>Page size:</label>
            <select value={pageSize} onChange={(e) => { setPage(0); setPageSize(Number(e.target.value)); }}>
              {[10, 20, 50].map(sz => <option key={sz} value={sz}>{sz}</option>)}
            </select>
            <button disabled={page === 0} onClick={() => setPage(p => Math.max(0, p - 1))}>Précédent</button>
            <button disabled={page + 1 >= totalPages} onClick={() => setPage(p => p + 1)}>Suivant</button>
          </div>
        </div>
        <div style={{ overflowX: 'auto' }}>
          <table className="table">
            <thead>
              <tr>
                <th>Type</th>
                <th>Horodatage</th>
                <th>Agent</th>
                <th>Source</th>
                <th>Sévérité</th>
                <th>Action</th>
                <th>Détail</th>
              </tr>
            </thead>
            <tbody>
              {pagedItems.map((it, idx) => (
                <tr key={`${idx}-${it.timestamp}`}>
                  <td style={{ fontWeight: 600 }}>{it.type || '—'}</td>
                  <td style={{ fontSize: '12px' }}>{it.timestamp ? new Date(it.timestamp).toLocaleString() : '—'}</td>
                  <td>{it.agentId || it.user || '—'}</td>
                  <td>{it.machine || it.destination || it.sourceIp || '—'}</td>
                  <td style={{ color: it.severity === 'critical' || it.severity === 'high' ? '#ef4444' : '#0f172a', fontWeight: 600 }}>
                    {it.severity || '—'}
                  </td>
                  <td>
                    <span style={{
                      background: (it.actionLabel || '').toLowerCase() === 'blocked' ? '#ef4444' : '#3b82f6',
                      color: '#fff',
                      padding: '2px 6px',
                      borderRadius: '3px',
                      fontSize: '11px'
                    }}>
                      {it.actionLabel || '—'}
                    </span>
                  </td>
                  <td style={{ maxWidth: 300, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                    {it.detail || '—'}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <section className="chart-row">
        <div className="panel" style={{ flex: 1 }}>
          <h3 className="panel-title">Vue globale par source (incidents + fichiers + alerts + clipboard + screenshots + usb)</h3>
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
    </>
  );
}
