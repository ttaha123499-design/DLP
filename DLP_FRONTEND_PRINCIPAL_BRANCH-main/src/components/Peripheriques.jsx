import { useMemo } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { HardDrive, PlugZap } from 'lucide-react';
import client from '../api/client.js';

function fetchUsbEvents() {
  return client.get('/api/agent/usb-events').then(r => r.data ?? []);
}

function updateDecision({ id, decision }) {
  return client.post(`/api/agent/usb-events/${id}/decision`, { decision }).then(r => r.data);
}

function formatTimestamp(ts) {
  if (!ts) return 'N/A';
  if (typeof ts === 'number') {
    return new Date(ts).toLocaleString();
  }
  const parsed = Date.parse(ts);
  return Number.isNaN(parsed) ? ts : new Date(parsed).toLocaleString();
}

export default function Peripheriques() {
  const queryClient = useQueryClient();
  const { data, isLoading, error } = useQuery({
    queryKey: ['usbEvents'],
    queryFn: fetchUsbEvents,
    refetchInterval: 3000,
    refetchIntervalInBackground: true
  });

  const mutation = useMutation({
    mutationFn: updateDecision,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['usbEvents'] })
  });

  const events = useMemo(() => Array.isArray(data) ? data : [], [data]);

  if (isLoading) return <div className="panel">Chargement des périphériques...</div>;
  if (error) return <div className="panel">Erreur lors du chargement</div>;

  return (
    <>
      <header className="page-header">
        <div>
          <h1>Périphériques</h1>
          <p style={{ margin: '6px 0 0', color: '#64748b' }}>
            Traçabilité des périphériques USB détectés par les agents
          </p>
        </div>
        <div className="badge amber" style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <PlugZap size={16} />
          Flux temps réel
        </div>
      </header>

      <div className="panel">
        <h3 className="panel-title">Périphériques détectés ({events.length})</h3>
        <div style={{ overflowX: 'auto' }}>
          <table className="table">
            <thead>
              <tr>
                <th>Périphérique</th>
                <th>Volume</th>
                <th>Fabricant / Modèle</th>
                <th>ID</th>
                <th>FileSystem</th>
                <th>Utilisateur</th>
                <th>Action</th>
                <th>Horodatage</th>
                <th>Décision</th>
              </tr>
            </thead>
            <tbody>
              {events.map(event => (
                <tr key={event.id}>
                  <td><strong>{event.device || 'Inconnu'}</strong></td>
                  <td><div style={{ fontSize: 12, color: '#64748b' }}>
                      {event.capacityBytes ? `${(event.capacityBytes / (1024*1024*1024)).toFixed(1)} GB` : '—'}
                    </div></td>
                  <td>
                    <div>{event.manufacturer || '—'} {event.product || ''}</div>
                  </td>
                  <td>
                    <div>{event.deviceId || '—'}</div>
                    <div style={{ fontSize: 12, color: '#64748b' }}>{event.vendorId ? `VID:${event.vendorId}` : ''} {event.productId ? `PID:${event.productId}` : ''}</div>
                  </td>
                  <td>
                    <div>{event.filesystem || 'N/A'}</div>
                  </td>
                  <td>{event.user || 'N/A'}</td>
                  <td style={{ color: event.action === 'insert' ? '#22c55e' : '#ef4444' }}>
                    {event.action || 'N/A'}
                  </td>
                  <td>{formatTimestamp(event.timestamp || event.receivedAt)}</td>
                  <td>
                    <div style={{ display: 'flex', gap: 8 }}>
                      <button
                        onClick={() => mutation.mutate({ id: event.id, decision: 'block' })}
                        disabled={mutation.isPending || event.decision === 'block'}
                        style={{
                          padding: '6px 10px',
                          borderRadius: 4,
                          border: '1px solid #ef4444',
                          background: event.decision === 'block' ? '#fee2e2' : 'white',
                          color: '#b91c1c',
                          cursor: 'pointer'
                        }}
                      >
                        Bloquer
                      </button>
                      <button
                        onClick={() => mutation.mutate({ id: event.id, decision: 'allow' })}
                        disabled={mutation.isPending || event.decision === 'allow'}
                        style={{
                          padding: '6px 10px',
                          borderRadius: 4,
                          border: '1px solid #22c55e',
                          background: event.decision === 'allow' ? '#dcfce7' : 'white',
                          color: '#15803d',
                          cursor: 'pointer'
                        }}
                      >
                        Autoriser
                      </button>
                    </div>
                    {event.decision && event.decision !== 'pending' && (
                      <div style={{ fontSize: 12, color: '#64748b', marginTop: 4 }}>
                        Décision: {event.decision}
                      </div>
                    )}
                  </td>
                </tr>
              ))}
              {events.length === 0 && (
                <tr>
                  <td colSpan={7} style={{ textAlign: 'center', color: '#94a3b8', padding: 16 }}>
                    Aucun périphérique détecté pour le moment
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

