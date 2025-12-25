import { useMemo, useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { RefreshCcw } from 'lucide-react';
import client from '../api/client.js';

function fetchFileScans() {
  return client.get('/api/file-scans').then(r => r.data);
}

const formatBytes = (bytes) => {
  if (bytes === null || bytes === undefined) return '—';
  if (bytes === 0) return '0 B';
  const k = 1024;
  const sizes = ['B', 'KB', 'MB', 'GB', 'TB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  const value = bytes / Math.pow(k, i);
  return `${value.toFixed(value >= 10 ? 0 : 1)} ${sizes[i]}`;
};

const formatDate = (value) => {
  if (!value) return '—';
  const date = new Date(value);
  return isNaN(date.getTime()) ? '—' : date.toLocaleString();
};

export default function Fichiers() {
  const { data, isLoading, error, refetch, isRefetching } = useQuery({
    queryKey: ['file-scans'],
    queryFn: fetchFileScans,
    refetchInterval: 5000,
    refetchIntervalInBackground: true
  });

  const [search, setSearch] = useState('');
  const [sensitivity, setSensitivity] = useState('ALL');
  const [agentFilter, setAgentFilter] = useState('ALL');
  const [machineFilter, setMachineFilter] = useState('ALL');

  const records = useMemo(
    () => (Array.isArray(data) ? data : data?.scanHistory || []),
    [data]
  );

  const agents = useMemo(() => {
    const set = new Set(records.map(r => r.agentId).filter(Boolean));
    return Array.from(set).sort();
  }, [records]);

  const machines = useMemo(() => {
    const set = new Set(records.map(r => r.machineName).filter(Boolean));
    return Array.from(set).sort();
  }, [records]);

  const sensitiveCount = useMemo(
    () => records.filter(r => r.hasDetections || r.detectionCount > 0).length,
    [records]
  );

  const totalDetections = useMemo(
    () => records.reduce((acc, r) => acc + (r.detectionCount || 0), 0),
    [records]
  );

  const filtered = useMemo(() => {
    const term = search.trim().toLowerCase();
    return records.filter((r) => {
      const matchesTerm =
        term === '' ||
        (r.fileName || '').toLowerCase().includes(term) ||
        (r.filePath || '').toLowerCase().includes(term) ||
        (r.agentId || '').toLowerCase().includes(term) ||
        (r.machineName || '').toLowerCase().includes(term);

      const matchesSensitivity =
        sensitivity === 'ALL' ||
        (sensitivity === 'SENSITIVE' && (r.hasDetections || (r.detectionCount || 0) > 0)) ||
        (sensitivity === 'SAFE' && !r.hasDetections && (r.detectionCount || 0) === 0);

      const matchesAgent = agentFilter === 'ALL' || r.agentId === agentFilter;
      const matchesMachine = machineFilter === 'ALL' || r.machineName === machineFilter;

      return matchesTerm && matchesSensitivity && matchesAgent && matchesMachine;
    });
  }, [records, search, sensitivity, agentFilter, machineFilter]);

  if (isLoading) return <div className="panel">Chargement des fichiers...</div>;
  if (error) return <div className="panel" style={{ color: '#ef4444' }}>Erreur de chargement des fichiers</div>;

  return (
    <>
      <header className="page-header">
        <div>
          <h1>Fichiers</h1>
          <p style={{ margin: '6px 0 0', color: '#64748b' }}>
            Historique des scans DLP avec statut de sensibilité et métadonnées
          </p>
        </div>
        <div style={{ display: 'flex', gap: 10, alignItems: 'center' }}>
          <span className="badge green">Total: {records.length}</span>
          <span className="badge yellow">Sensibles: {sensitiveCount}</span>
          <span className="badge blue">Violations: {totalDetections}</span>
          <button
            onClick={() => refetch()}
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 6,
              padding: '8px 12px',
              borderRadius: 6,
              border: '1px solid #cbd5e1',
              background: '#fff',
              cursor: 'pointer',
              color: '#0ea5e9',
              fontWeight: 600
            }}
            title="Rafraîchir les scans"
          >
            <RefreshCcw size={16} /> {isRefetching ? 'Rafraîchissement...' : 'Rafraîchir'}
          </button>
        </div>
      </header>

      <div className="panel" style={{ marginBottom: 16 }}>
        <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap', alignItems: 'center' }}>
          <input
            type="text"
            placeholder="Rechercher (nom, chemin, agent)"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            style={{
              flex: 1,
              minWidth: 220,
              padding: '10px 12px',
              border: '1px solid #cbd5e1',
              borderRadius: 6
            }}
          />

          <select
            value={sensitivity}
            onChange={(e) => setSensitivity(e.target.value)}
            style={{ padding: '10px 12px', borderRadius: 6, border: '1px solid #cbd5e1' }}
          >
            <option value="ALL">Tous</option>
            <option value="SENSITIVE">Sensibles seulement</option>
            <option value="SAFE">Non sensibles</option>
          </select>

          <select
            value={agentFilter}
            onChange={(e) => setAgentFilter(e.target.value)}
            style={{ padding: '10px 12px', borderRadius: 6, border: '1px solid #cbd5e1' }}
          >
            <option value="ALL">Tous les agents</option>
            {agents.map(agent => (
              <option key={agent} value={agent}>{agent}</option>
            ))}
          </select>

        </div>
      </div>

      <div className="panel">
        <h3 className="panel-title">Historique des scans ({filtered.length})</h3>
        <div style={{ overflowX: 'auto' }}>
          <table className="table">
            <thead>
              <tr>
                <th>Nom</th>
                <th>Chemin</th>
                <th>Hash</th>
                <th>Taille</th>
                <th>Dernier scan</th>
                <th>Dernière modif</th>
                <th>Agent ID</th>
                <th>Sensible</th>
                <th>Règles violées</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((r) => (
                <tr key={r.id || r.filePath}>
                  <td><strong>{r.fileName || '—'}</strong></td>
                  <td style={{ maxWidth: 240, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{r.filePath || '—'}</td>
                  <td style={{ maxWidth: 260, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', fontSize: 12 }}>{r.fileHash || '—'}</td>
                  <td>{formatBytes(r.fileSize)}</td>
                  <td style={{ fontSize: 12 }}>{formatDate(r.lastScannedAt)}</td>
                  <td style={{ fontSize: 12 }}>{formatDate(r.lastModifiedAt)}</td>
                  <td style={{ fontSize: 12 }}>{r.agentId || '—'}</td>
                  <td>
                    <span
                      className="badge"
                      style={{
                        background: r.hasDetections || (r.detectionCount || 0) > 0 ? '#fee2e2' : '#ecfeff',
                        color: r.hasDetections || (r.detectionCount || 0) > 0 ? '#b91c1c' : '#0369a1'
                      }}
                    >
                      {r.hasDetections || (r.detectionCount || 0) > 0 ? 'True' : 'False'}
                    </span>
                  </td>
                  <td style={{ textAlign: 'center', fontWeight: 700 }}>{r.detectionCount ?? 0}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </>
  );
}





