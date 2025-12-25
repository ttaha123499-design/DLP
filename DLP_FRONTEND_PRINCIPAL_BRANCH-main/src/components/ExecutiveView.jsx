import ComplianceScoreCard from './ComplianceScoreCard.jsx';
import RiskHeatMap from './RiskHeatMap.jsx';
import TrendIndicators from './TrendIndicators.jsx';
import { ShieldCheck, AlertTriangle, TrendingUp, Users } from 'lucide-react';

export default function ExecutiveView({ data }) {
  const incidents = data?.incidents?.items || [];
  const emailStats = data?.emailStats || {};
  const policyStats = data?.policyStats || {};

  // Calculate executive metrics
  const totalBlocked = incidents.filter(i => i.action === 'blocked').length;
  const riskScore = calculateRiskScore(incidents);
  const dataExposureRisk = emailStats.externalWithSensitiveCount || 0;

  return (
    <>
      <section className="kpi-grid">
        <div className="panel">
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '16px' }}>
            <div style={{
              width: '48px',
              height: '48px',
              borderRadius: '12px',
              background: 'linear-gradient(135deg, #3b82f6, #6366f1)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: 'white'
            }}>
              <ShieldCheck size={24} />
            </div>
            <div>
              <p style={{ margin: 0, color: '#64748b', fontSize: '14px' }}>Overall Protection Score</p>
              <h2 style={{ margin: '4px 0', fontSize: '32px' }}>{riskScore}%</h2>
              <div style={{
                height: '6px',
                background: '#e2e8f0',
                borderRadius: '3px',
                overflow: 'hidden',
                width: '200px'
              }}>
                <div style={{
                  height: '100%',
                  width: `${riskScore}%`,
                  background: riskScore > 70 ? '#22c55e' : riskScore > 40 ? '#f59e0b' : '#ef4444',
                  borderRadius: '3px'
                }}></div>
              </div>
            </div>
          </div>
        </div>

        <div className="panel">
          <p style={{ margin: 0, color: '#64748b', fontSize: '14px' }}>Data Exposures Blocked</p>
          <h2 style={{ margin: '8px 0', fontSize: '32px' }}>{totalBlocked}</h2>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: '#64748b' }}>
            <AlertTriangle size={16} />
            <span style={{ fontSize: '14px' }}>{dataExposureRisk} potential external leaks prevented</span>
          </div>
        </div>

        <div className="panel">
          <p style={{ margin: 0, color: '#64748b', fontSize: '14px' }}>Policy Coverage</p>
          <h2 style={{ margin: '8px 0', fontSize: '32px' }}>
            {policyStats.enabled ? 'Active' : 'Disabled'}
          </h2>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: '#64748b' }}>
            <Users size={16} />
            <span style={{ fontSize: '14px' }}>
              {policyStats.blockedCount || 0} file types blocked
            </span>
          </div>
        </div>
      </section>

      <section className="chart-row">
        <RiskHeatMap incidents={incidents} />
        <ComplianceScoreCard 
          blockedCount={totalBlocked}
          riskScore={riskScore}
          emailStats={emailStats}
        />
      </section>

      <section className="chart-row">
        <TrendIndicators incidents={incidents} />
        
        <div className="panel">
          <h3 className="panel-title">Key Findings</h3>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
            <div style={{ 
              padding: '12px', 
              background: '#fef3c7', 
              borderRadius: '8px',
              borderLeft: '4px solid #f59e0b'
            }}>
              <strong>Top Risk:</strong> Email data leakage to external domains
              <p style={{ margin: '8px 0 0', color: '#92400e', fontSize: '14px' }}>
                {emailStats.externalWithSensitiveCount || 0} attempts blocked in last 24h
              </p>
            </div>
            <div style={{ 
              padding: '12px', 
              background: '#f0f9ff', 
              borderRadius: '8px',
              borderLeft: '4px solid #0ea5e9'
            }}>
              <strong>Success Story:</strong> File extension policy
              <p style={{ margin: '8px 0 0', color: '#0369a1', fontSize: '14px' }}>
                Blocked {policyStats.blockedCount || 0} potentially malicious file types
              </p>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}

function calculateRiskScore(incidents) {
  if (!incidents.length) return 100;
  
  const severityScores = {
    'critical': 0,
    'high': 25,
    'medium': 50,
    'low': 75
  };
  
  const avgScore = incidents.reduce((sum, inc) => {
    return sum + (severityScores[inc.severity?.toLowerCase()] || 50);
  }, 0) / incidents.length;
  
  return Math.max(0, Math.min(100, 100 - avgScore));
}