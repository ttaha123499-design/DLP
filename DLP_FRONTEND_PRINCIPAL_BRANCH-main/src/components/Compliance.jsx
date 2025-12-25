import { useMemo, useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { ShieldCheck, FileText, Lock, Filter, Info } from 'lucide-react';
import client from '../api/client.js';

function fetchPolicies() {
  return client.get('/api/policies/data-types').then(r => r.data ?? []);
}

export default function Compliance() {
  const [typeFilter, setTypeFilter] = useState('ALL');
  const [search, setSearch] = useState('');

  const { data, isLoading, error } = useQuery({
    queryKey: ['compliance-policies'],
    queryFn: fetchPolicies,
    refetchInterval: 10000,
    refetchIntervalInBackground: true
  });

  const categories = useMemo(() => Array.isArray(data) ? data : [], [data]);
  const categoryOptions = useMemo(() => ['ALL', ...categories.map(c => c.category)], [categories]);

  const filtered = useMemo(() => {
    const cats = typeFilter === 'ALL' ? categories : categories.filter(c => c.category === typeFilter);
    return cats.map(c => ({
      ...c,
      dataTypes: (c.dataTypes || []).map(dt => ({
        ...dt,
        rules: (dt.rules || []).filter(r => {
          if (!search.trim()) return true;
          const s = search.toLowerCase();
          return r.name?.toLowerCase().includes(s) || dt.name?.toLowerCase().includes(s) || c.category?.toLowerCase().includes(s);
        })
      })).filter(dt => (dt.rules || []).length > 0)
    })).filter(c => (c.dataTypes || []).length > 0);
  }, [categories, typeFilter, search]);

  if (isLoading) return <div className="panel">Chargement des policies...</div>;
  if (error) return <div className="panel">Erreur lors du chargement des policies</div>;
  return (
    <>
      <header className="page-header">
        <div>
          <h1>Compliance Library</h1>
          <p style={{ margin: '6px 0 0', color: '#64748b' }}>
            Data types et politiques de détection (HIPAA, PCI-DSS, PII)
          </p>
        </div>
        <div className="badge blue" style={{ display: 'flex', gap: 6, alignItems: 'center' }}>
          <ShieldCheck size={14} />
          3 familles de policies
        </div>
      </header>

      {/* Top controls */}
      <div className="panel" style={{ display: 'flex', gap: 12, alignItems: 'center', flexWrap: 'wrap', padding: '12px 16px' }}>
        <select value={typeFilter} onChange={e => setTypeFilter(e.target.value)} style={{ minWidth: 140 }}>
          {categoryOptions.map(opt => <option key={opt} value={opt}>{opt}</option>)}
        </select>
        <input
          placeholder="Recherche"
          value={search}
          onChange={e => setSearch(e.target.value)}
          style={{ flex: 1, minWidth: 220, padding: '8px 10px', borderRadius: 6, border: '1px solid #e2e8f0' }}
        />
        <button
          style={{ display: 'flex', gap: 6, alignItems: 'center', padding: '8px 12px', border: '1px solid #cbd5e1', borderRadius: 6, background: '#f8fafc' }}
        >
          <Filter size={14} />
          Filtrer
        </button>
      </div>

      {/* Info bar */}
      <div className="panel" style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '10px 12px', background: '#f8fafc' }}>
        <div style={{ width: 22, height: 22, borderRadius: '50%', background: '#e0f2fe', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <Info size={14} color="#0ea5e9" />
        </div>
        <span style={{ color: '#64748b', fontSize: 13 }}>Sélectionnez une catégorie, recherchez une règle, puis parcourez les cartes ci-dessous.</span>
      </div>

      <div style={{ display: 'grid', gap: 16, gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))' }}>
        {filtered.map(cat => (
          <div key={cat.category} className="panel" style={{ borderTop: '4px solid #0ea5e9' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 10 }}>
              <FileText size={18} color="#0ea5e9" />
              <div>
                <h3 style={{ margin: 0 }}>{cat.category}</h3>
                <p style={{ margin: 0, color: '#94a3b8', fontSize: 13 }}>Policies from backend JSON</p>
              </div>
            </div>
            {(cat.dataTypes || []).map(dt => (
              <div key={dt.name} style={{ marginBottom: 12 }}>
                <div style={{ fontWeight: 600, marginBottom: 6 }}>{dt.name}</div>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
                  {(dt.rules || []).map(rule => (
                    <span
                      key={rule.name}
                      className="badge"
                      style={{
                        background: '#e2e8f0',
                        color: '#0f172a',
                        border: '1px solid #cbd5e1',
                        fontSize: 12
                      }}
                      title={rule.description || ''}
                    >
                      {rule.name}
                    </span>
                  ))}
                  {(!dt.rules || dt.rules.length === 0) && (
                    <span style={{ color: '#94a3b8', fontSize: 12 }}>Aucune règle</span>
                  )}
                </div>
              </div>
            ))}
          </div>
        ))}
      </div>

     
    </>
  );
}

