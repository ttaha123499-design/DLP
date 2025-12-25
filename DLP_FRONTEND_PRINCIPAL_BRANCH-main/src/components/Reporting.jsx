import { useMemo, useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import client from '../api/client.js';

async function fetchAllEvents() {
  const [incidents, emails, clipboard, screenshots] = await Promise.all([
    client.get('/api/incidents').then(r => r.data || {}),
    client.get('/api/incidents/email').then(r => r.data || []),
    client.get('/api/agent/clipboard-events').then(r => r.data || []),
    client.get('/api/agent/screenshot-events').then(r => r.data || []),
  ]);

  const incidentItems = (incidents.items || []).map(it => ({
    id: it.id || crypto.randomUUID(),
    type: 'INCIDENT',
    timestamp: it.timestamp,
    agentId: it.agentId || 'N/A',
    source: it.hostname || 'N/A',
    category: it.category || '—',
    severity: (it.severity || 'medium').toLowerCase(),
    action: it.action || 'detected',
    detail: it.type || it.description || 'N/A'
  }));

  const emailItems = emails.map(it => ({
    id: it.incidentId || crypto.randomUUID(),
    type: 'EMAIL',
    timestamp: it.timestamp,
    agentId: it.agentId || 'N/A',
    source: `${it.from || 'N/A'} → ${it.to || 'N/A'}`,
    category: it.status || '—',
    severity: it.hasSensitiveData ? 'high' : 'medium',
    action: it.status || 'detected',
    detail: it.subject || 'N/A'
  }));

  const clipboardItems = clipboard.map(ev => ({
    id: ev.id || crypto.randomUUID(),
    type: 'CLIPBOARD',
    timestamp: ev.timestamp,
    agentId: ev.agentId || 'N/A',
    source: ev.application || 'N/A',
    category: ev.policy || '—',
    severity: ev.sensitive ? 'high' : 'info',
    action: ev.action || 'copy',
    detail: ev.contentPreview || '—'
  }));

  const screenshotItems = screenshots.map(ev => ({
    id: ev.id || crypto.randomUUID(),
    type: 'SCREENSHOT',
    timestamp: ev.timestamp,
    agentId: ev.agentId || 'N/A',
    source: ev.machine || 'N/A',
    category: ev.method || '—',
    severity: ev.blocked ? 'info' : 'high',
    action: ev.blocked ? 'blocked' : 'allowed',
    detail: ev.notes || '—'
  }));

  return [...incidentItems, ...emailItems, ...clipboardItems, ...screenshotItems];
}

const severityColors = {
  critical: '#ef4444',
  high: '#ef4444',
  medium: '#f59e0b',
  low: '#22c55e',
  info: '#0ea5e9'
};

export default function Reporting() {
  const [typeFilter, setTypeFilter] = useState('ALL');
  const [severityFilter, setSeverityFilter] = useState('ALL');
  const [search, setSearch] = useState('');

  const { data, isLoading } = useQuery({
    queryKey: ['reporting-events'],
    queryFn: fetchAllEvents,
    refetchInterval: 3000,
    refetchIntervalInBackground: true
  });

  const filtered = useMemo(() => {
    const list = Array.isArray(data) ? data : [];
    return list.filter(it => {
      if (typeFilter !== 'ALL' && it.type !== typeFilter) return false;
      if (severityFilter !== 'ALL' && (it.severity || '').toLowerCase() !== severityFilter.toLowerCase()) return false;
      if (search.trim()) {
        const s = search.toLowerCase();
        return (
          (it.detail || '').toLowerCase().includes(s) ||
          (it.source || '').toLowerCase().includes(s) ||
          (it.category || '').toLowerCase().includes(s)
        );
      }
      return true;
    }).sort((a, b) => new Date(b.timestamp || 0) - new Date(a.timestamp || 0));
  }, [data, typeFilter, severityFilter, search]);

  const downloadJson = () => {
    const blob = new Blob([JSON.stringify(filtered, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'dlp-events.json';
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  };

  const downloadPdf = async () => {
    try {
      const [{ default: JsPDF }, autoTable] = await Promise.all([
        import('jspdf'),
        import('jspdf-autotable')
      ]);
      const doc = new JsPDF();
      doc.setFontSize(14);
      doc.text('DLP Events Report', 14, 16);
      doc.setFontSize(10);
      doc.text(`Généré: ${new Date().toLocaleString()}`, 14, 24);
      doc.text(`Total: ${filtered.length}`, 14, 30);

      const rows = filtered.map(it => ([
        it.type,
        new Date(it.timestamp || Date.now()).toLocaleString(),
        it.agentId,
        it.source,
        it.category,
        it.severity,
        it.action,
        it.detail?.slice(0, 80) || ''
      ]));

      autoTable.default(doc, {
        startY: 34,
        head: [['Type', 'Horodatage', 'Agent', 'Source', 'Catégorie', 'Sévérité', 'Action', 'Détail']],
        body: rows,
        styles: { fontSize: 8, cellPadding: 2 },
        headStyles: { fillColor: [14, 165, 233] },
        alternateRowStyles: { fillColor: [245, 245, 245] },
      });

      doc.save('dlp-events.pdf');
    } catch (err) {
      alert('PDF export failed, downloading JSON instead');
      downloadJson();
    }
  };

  const typeOptions = ['ALL', 'INCIDENT', 'EMAIL', 'CLIPBOARD', 'SCREENSHOT'];
  const severityOptions = ['ALL', 'info', 'low', 'medium', 'high', 'critical'];

  return (
    <>
      <header className="page-header">
        <div>
          <h1>Reporting & Audit</h1>
          <p style={{ margin: '6px 0 0', color: '#64748b' }}>
            Vue unifiée (Incidents + Emails + Clipboard + Screenshots) avec export filtré
          </p>
        </div>
        <div className="badge green">Backend synchronized</div>
      </header>

      <div className="panel">
        <h3 className="panel-title">Filtres & Export</h3>
        <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap', alignItems: 'center', marginBottom: 10 }}>
          <label style={{ display: 'flex', gap: 6, alignItems: 'center' }}>
            Type
            <select value={typeFilter} onChange={e => setTypeFilter(e.target.value)}>
              {typeOptions.map(opt => <option key={opt} value={opt}>{opt}</option>)}
            </select>
          </label>
          <label style={{ display: 'flex', gap: 6, alignItems: 'center' }}>
            Sévérité
            <select value={severityFilter} onChange={e => setSeverityFilter(e.target.value)}>
              {severityOptions.map(opt => <option key={opt} value={opt}>{opt}</option>)}
            </select>
          </label>
          <input
            placeholder="Recherche "
            value={search}
            onChange={e => setSearch(e.target.value)}
            style={{ padding: '6px 10px', minWidth: 240 }}
          />
          <div style={{ marginLeft: 'auto', display: 'flex', gap: 8 }}>
            <button
              style={{ padding: '8px 14px', background: '#0ea5e9', color: '#fff', border: 'none', borderRadius: 4 }}
              onClick={downloadPdf}
              disabled={isLoading}
            >
              Télécharger PDF ({filtered.length})
            </button>
            <button
              style={{ padding: '8px 14px', background: '#22c55e', color: '#fff', border: 'none', borderRadius: 4 }}
              onClick={downloadJson}
              disabled={isLoading}
            >
              Télécharger JSON
            </button>
          </div>
        </div>
       
      </div>

      <div className="panel">
        <h3 className="panel-title">Événements ({filtered.length})</h3>
        <div style={{ overflowX: 'auto' }}>
          <table className="table">
            <thead>
              <tr>
                <th>Type</th>
                <th>Horodatage</th>
                <th>Agent</th>
                <th>Sévérité</th>
                <th>Action</th>
                <th>Détail</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map(it => (
                <tr key={it.id}>
                  <td style={{ fontWeight: 600 }}>{it.type}</td>
                  <td style={{ fontSize: '12px' }}>{new Date(it.timestamp || Date.now()).toLocaleString()}</td>
                  <td>{it.agentId}</td>
                  <td style={{ color: severityColors[it.severity] || '#0f172a', fontWeight: 600 }}>
                    {it.severity}
                  </td>
                  <td>
                    <span style={{
                      background: (it.action || '').toLowerCase() === 'blocked' ? '#ef4444' : '#3b82f6',
                      color: '#fff',
                      padding: '2px 6px',
                      borderRadius: '3px',
                      fontSize: '11px'
                    }}>
                      {it.action}
                    </span>
                  </td>
                  <td style={{ maxWidth: 300, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                    {it.detail}
                  </td>
                </tr>
              ))}
              {filtered.length === 0 && (
                <tr>
                  <td colSpan={8} style={{ textAlign: 'center', color: '#94a3b8', padding: 16 }}>
                    Aucun événement pour ces filtres
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </>
  );
}
