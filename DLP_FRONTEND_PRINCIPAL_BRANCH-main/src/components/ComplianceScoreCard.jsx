import { TrendingUp, TrendingDown, Minus } from 'lucide-react';

export default function ComplianceScoreCard({ blockedCount, riskScore, emailStats }) {
  const trend = riskScore > 85 ? 'up' : riskScore > 70 ? 'stable' : 'down';
  
  return (
    <div className="panel">
      <h3 className="panel-title">Compliance Overview</h3>
      <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
        <div>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span style={{ color: '#64748b', fontSize: '14px' }}>Overall Score</span>
            <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
              {trend === 'up' && <TrendingUp size={16} color="#22c55e" />}
              {trend === 'stable' && <Minus size={16} color="#f59e0b" />}
              {trend === 'down' && <TrendingDown size={16} color="#ef4444" />}
              <span style={{ 
                color: trend === 'up' ? '#22c55e' : trend === 'stable' ? '#f59e0b' : '#ef4444',
                fontWeight: '500'
              }}>
                {trend === 'up' ? 'Improving' : trend === 'stable' ? 'Stable' : 'Declining'}
              </span>
            </div>
          </div>
          <div style={{ 
            height: '8px',
            background: '#e2e8f0',
            borderRadius: '4px',
            margin: '8px 0',
            overflow: 'hidden'
          }}>
            <div style={{
              height: '100%',
              width: `${riskScore}%`,
              background: `linear-gradient(90deg, 
                ${riskScore > 70 ? '#22c55e' : riskScore > 40 ? '#f59e0b' : '#ef4444'} 0%, 
                ${riskScore > 70 ? '#16a34a' : riskScore > 40 ? '#d97706' : '#dc2626'} 100%)`,
              borderRadius: '4px'
            }}></div>
          </div>
          <div style={{ 
            display: 'flex', 
            justifyContent: 'space-between',
            fontSize: '12px',
            color: '#64748b'
          }}>
            <span>0%</span>
            <span>50%</span>
            <span>100%</span>
          </div>
        </div>
        
        <div>
          <p style={{ margin: '0 0 8px', color: '#64748b', fontSize: '14px' }}>
            Data Leak Prevention
          </p>
          <div style={{ display: 'flex', justifyContent: 'space-between' }}>
            <div>
              <strong style={{ fontSize: '18px', color: '#0f172a' }}>
                {blockedCount}
              </strong>
              <p style={{ margin: '4px 0 0', fontSize: '12px', color: '#64748b' }}>
                incidents blocked
              </p>
            </div>
            <div>
              <strong style={{ fontSize: '18px', color: '#0f172a' }}>
                {emailStats.externalWithSensitiveCount || 0}
              </strong>
              <p style={{ margin: '4px 0 0', fontSize: '12px', color: '#64748b' }}>
                external leaks prevented
              </p>
            </div>
          </div>
        </div>
        
        <div style={{ 
          padding: '12px',
          background: '#f0f9ff',
          borderRadius: '8px',
          borderLeft: '4px solid #0ea5e9'
        }}>
          <p style={{ margin: 0, fontSize: '14px', color: '#0369a1' }}>
            <strong>Recommendation:</strong> {getRecommendation(riskScore)}
          </p>
        </div>
      </div>
    </div>
  );
}

function getRecommendation(score) {
  if (score > 85) return 'Continue current security measures';
  if (score > 70) return 'Review medium-risk incidents';
  if (score > 40) return 'Investigate high-risk patterns';
  return 'Immediate security review required';
}