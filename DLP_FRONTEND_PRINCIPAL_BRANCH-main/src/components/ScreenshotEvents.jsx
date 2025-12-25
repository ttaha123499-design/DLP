import { useMemo } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Camera, ShieldOff } from 'lucide-react';
import client from '../api/client.js';

const fetchScreenshotEvents = () => client.get('/api/agent/screenshot-events').then(r => r.data ?? []);

const formatDate = value => {
  if (!value) return 'N/A';
  const parsed = Date.parse(value);
  return Number.isNaN(parsed) ? value : new Date(parsed).toLocaleString();
};

export default function ScreenshotEvents() {
  const { data, isLoading, error } = useQuery({
    queryKey: ['screenshotEvents'],
    queryFn: fetchScreenshotEvents,
    refetchInterval: 3000,
    refetchIntervalInBackground: true
  });

  const events = useMemo(() => Array.isArray(data) ? data : [], [data]);

  if (isLoading) return <div className="panel">Chargement des tentatives de capture d&apos;écran...</div>;
  if (error) return <div className="panel">Erreur lors du chargement des événements</div>;

  const blocked = events.filter(e => e.blocked).length;

  return (
    <>
      <header className="page-header">
        <div>
          <h1>Screenshot Events</h1>
          <p style={{ margin: '6px 0 0', color: '#64748b' }}>
            Tentatives de capture d&apos;écran signalées par les agents
          </p>
        </div>
        <div style={{ display: 'flex', gap: 12, alignItems: 'center' }}>
          <div className="badge purple" style={{ display: 'flex', gap: 6, alignItems: 'center' }}>
            <Camera size={16} />
            {events.length} tentatives
          </div>
          <div className="badge red" style={{ display: 'flex', gap: 6, alignItems: 'center' }}>
            <ShieldOff size={16} />
            {blocked} bloquées
          </div>
        </div>
      </header>

      <div className="panel">
        <h3 className="panel-title">Screenshots ({events.length})</h3>
        <div style={{ overflowX: 'auto' }}>
          <table className="table">
            <thead>
              <tr>
                <th>Agent</th>
                <th>Utilisateur</th>
                <th>Machine</th>
                <th>Méthode</th>
                <th>Bloqué ?</th>
                <th>Notes</th>
                <th>Horodatage</th>
                <th>Reçu</th>
              </tr>
            </thead>
            <tbody>
              {events.map(ev => (
                <tr key={ev.id || `${ev.agentId}-${ev.timestamp}-${Math.random()}`}>
                  <td>{ev.agentId || 'N/A'}</td>
                  <td>{ev.user || 'N/A'}</td>
                  <td>{ev.machine || 'N/A'}</td>
                  <td>{ev.method || 'N/A'}</td>
                  <td style={{ color: ev.blocked ? '#22c55e' : '#ef4444', fontWeight: 600 }}>
                    {ev.blocked ? 'Oui' : 'Non'}
                  </td>
                  <td style={{ maxWidth: 260, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                    {ev.notes || '—'}
                  </td>
                  <td>{formatDate(ev.timestamp)}</td>
                  <td>{formatDate(ev.receivedAt)}</td>
                </tr>
              ))}
              {events.length === 0 && (
                <tr>
                  <td colSpan={8} style={{ textAlign: 'center', color: '#94a3b8', padding: 16 }}>
                    Aucune tentative de capture détectée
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

