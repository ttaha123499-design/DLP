import { useMemo } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Mail, ShieldAlert } from 'lucide-react';
import client from '../api/client.js';

function fetchEmailIncidents() {
  return client.get('/api/incidents/email').then(r => r.data ?? []);
}

function formatDate(value) {
  if (!value) return 'N/A';
  const parsed = Date.parse(value);
  return Number.isNaN(parsed) ? value : new Date(parsed).toLocaleString();
}

const statusTone = status => {
  if (!status) return '#94a3b8';
  const s = status.toUpperCase();
  if (s === 'BLOCKED') return '#ef4444';
  if (s === 'ALLOWED') return '#22c55e';
  return '#f59e0b';
};

export default function Emails() {
  const { data, isLoading, error } = useQuery({
    queryKey: ['emailIncidents'],
    queryFn: fetchEmailIncidents,
    refetchInterval: 3000,
    refetchIntervalInBackground: true
  });

  const incidents = useMemo(() => Array.isArray(data) ? data : [], [data]);

  if (isLoading) return <div className="panel">Chargement des emails sensibles...</div>;
  if (error) return <div className="panel">Erreur lors du chargement des emails</div>;

  const sensitiveCount = incidents.filter(i => i.hasSensitiveData).length;
  const blockedCount = incidents.filter(i => (i.status || '').toUpperCase() === 'BLOCKED').length;

  return (
    <>
      <header className="page-header">
        <div>
          <h1>Emails sensibles</h1>
          <p style={{ margin: '6px 0 0', color: '#64748b' }}>
            Incidents email détectés par l&apos;agent (PII, PCI, données sensibles)
          </p>
        </div>
        <div style={{ display: 'flex', gap: 12, alignItems: 'center' }}>
          <div className="badge amber" style={{ display: 'flex', gap: 6, alignItems: 'center' }}>
            <Mail size={16} />
            {incidents.length} détectés
          </div>
          <div className="badge red" style={{ display: 'flex', gap: 6, alignItems: 'center' }}>
            <ShieldAlert size={16} />
            {blockedCount} bloqués · {sensitiveCount} sensibles
          </div>
        </div>
      </header>

      <div className="panel">
        <h3 className="panel-title">Emails sensibles ({incidents.length})</h3>
        <div style={{ overflowX: 'auto' }}>
          <table className="table">
            <thead>
              <tr>
                <th>Sujet</th>
                <th>De</th>
                <th>À</th>
                <th>Agent</th>
                <th>Status</th>
                <th>Raison</th>
                <th>Sensible ?</th>
                <th>Dest. externe ?</th>
                <th>Domaine</th>
                <th>Horodatage</th>
              </tr>
            </thead>
            <tbody>
              {incidents.map(inc => (
                <tr key={inc.incidentId || `${inc.agentId}-${inc.timestamp || Math.random()}`}>
                  <td><strong>{inc.subject || 'N/A'}</strong></td>
                  <td>{inc.from || 'N/A'}</td>
                  <td>{inc.to || 'N/A'}</td>
                  <td>{inc.agentId || 'N/A'}</td>
                  <td style={{ color: statusTone(inc.status), fontWeight: 600 }}>
                    {inc.status || 'N/A'}
                  </td>
                  <td>{inc.reason || 'N/A'}</td>
                  <td>{inc.hasSensitiveData ? 'Oui' : 'Non'}</td>
                  <td>{inc.externalRecipient ? 'Oui' : 'Non'}</td>
                  <td>{inc.recipientDomain || 'N/A'}</td>
                  <td>{formatDate(inc.timestamp)}</td>
                </tr>
              ))}
              {incidents.length === 0 && (
                <tr>
                  <td colSpan={10} style={{ textAlign: 'center', color: '#94a3b8', padding: 16 }}>
                    Aucun email sensible détecté pour le moment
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

