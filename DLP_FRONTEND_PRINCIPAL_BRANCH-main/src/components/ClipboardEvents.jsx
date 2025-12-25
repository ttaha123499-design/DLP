import { useMemo } from 'react';
import { useQuery } from '@tanstack/react-query';
import { ClipboardList, Shield, AlertTriangle } from 'lucide-react';
import client from '../api/client.js';

const fetchClipboardEvents = () => client.get('/api/agent/clipboard-events').then(r => r.data ?? []);

const formatDate = value => {
  if (!value) return 'N/A';
  const parsed = Date.parse(value);
  return Number.isNaN(parsed) ? value : new Date(parsed).toLocaleString();
};

export default function ClipboardEvents() {
  const { data, isLoading, error } = useQuery({
    queryKey: ['clipboardEvents'],
    queryFn: fetchClipboardEvents,
    refetchInterval: 3000,
    refetchIntervalInBackground: true
  });

  const events = useMemo(() => Array.isArray(data) ? data : [], [data]);

  if (isLoading) return <div className="panel">Chargement des événements presse-papiers...</div>;
  if (error) return <div className="panel">Erreur lors du chargement des événements</div>;

  const sensitiveCount = events.filter(e => e.sensitive).length;

  return (
    <>
      <header className="page-header">
        <div>
          <h1>Clipboard Events</h1>
          <p style={{ margin: '6px 0 0', color: '#64748b' }}>
            Opérations copier/coller détectées et évaluées par l&apos;agent DLP
          </p>
        </div>
        <div style={{ display: 'flex', gap: 12, alignItems: 'center' }}>
          <div className="badge blue" style={{ display: 'flex', gap: 6, alignItems: 'center' }}>
            <ClipboardList size={16} />
            {events.length} événements
          </div>
          <div className="badge red" style={{ display: 'flex', gap: 6, alignItems: 'center' }}>
            <Shield size={16} />
            {sensitiveCount} sensibles
          </div>
        </div>
      </header>

      <div className="panel">
        <h3 className="panel-title">Clipboard ({events.length})</h3>
        <div style={{ overflowX: 'auto' }}>
          <table className="table">
            <thead>
              <tr>
                <th>Action</th>
                <th>Agent</th>
                <th>Application</th>
                <th>Preview</th>
                <th>Longueur</th>
                <th>Horodatage</th>
              </tr>
            </thead>
            <tbody>
              {events.map(ev => (
                <tr key={ev.id || `${ev.agentId}-${ev.timestamp}-${Math.random()}`}>
                  <td style={{ fontWeight: 600, color: ev.sensitive ? '#ef4444' : '#0f172a' }}>
                    {ev.action || 'N/A'}
                  </td>
                  <td>{ev.agentId || 'N/A'}</td>
                  <td>{ev.application || 'N/A'}</td>
                  <td style={{ maxWidth: 320, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                    {ev.contentPreview || '—'}
                  </td>
                  <td>{ev.contentLength ?? 'N/A'}</td>
                  <td>{formatDate(ev.timestamp)}</td>
                </tr>
              ))}
              {events.length === 0 && (
                <tr>
                  <td colSpan={9} style={{ textAlign: 'center', color: '#94a3b8', padding: 16 }}>
                    Aucun événement clipboard détecté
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







