import { Routes, Route, NavLink } from 'react-router-dom';
import { Shield, Activity, Cpu, BarChart3, HardDrive, Mail, ClipboardList, Camera, ShieldCheck, FileText } from 'lucide-react';
import { useQuery } from '@tanstack/react-query';
import client from './api/client.js';
import Dashboard from './components/Dashboard.jsx';
import Incidents from './components/Incidents.jsx';
import Endpoints from './components/Endpoints.jsx';
import Reporting from './components/Reporting.jsx';
import DashboardV2 from './components/DashboardV2.jsx';
import Peripheriques from './components/Peripheriques.jsx';
import Emails from './components/Emails.jsx';
import ClipboardEvents from './components/ClipboardEvents.jsx';
import ScreenshotEvents from './components/ScreenshotEvents.jsx';
import Compliance from './components/Compliance.jsx';
import Fichiers from './components/Fichiers.jsx';
import logoImage from './logo.jpg';
import './index.css';

// Update navLinks to include new dashboard
const navLinks = [
  { to: '/', label: 'Dashboard', icon: <BarChart3 size={18} /> },
  { to: '/incidents', label: 'Incidents', icon: <Activity size={18} /> },
  { to: '/endpoints', label: 'Endpoints', icon: <Cpu size={18} /> },
  { to: '/fichiers', label: 'Fichiers', icon: <FileText size={18} /> },
  { to: '/peripheriques', label: 'Périphériques', icon: <HardDrive size={18} /> },
  { to: '/emails', label: 'Emails', icon: <Mail size={18} /> },
  { to: '/clipboard', label: 'Clipboard', icon: <ClipboardList size={18} /> },
  { to: '/screenshots', label: 'Screenshots', icon: <Camera size={18} /> },
  { to: '/compliance', label: 'Compliance', icon: <ShieldCheck size={18} /> },
  { to: '/reporting', label: 'Reporting', icon: <Activity size={18} /> }
];

function AgentHealthPanel() {
  const { data: healthStats, isLoading } = useQuery({
    queryKey: ['agent-health-stats'],
    queryFn: () => client.get('/api/endpoints/health-stats').then(r => r.data),
    refetchInterval: 3000 // Refresh every 3 seconds to update status more frequently
  });

  if (isLoading) {
    return (
      <div className="panel">
        <p style={{ margin: 0, color: '#94a3b8', fontSize: 13 }}>Agent Health</p>
        <h3 style={{ margin: '10px 0 2px' }}>Loading...</h3>
      </div>
    );
  }

  const healthy = healthStats?.healthy || 0;
  const down = healthStats?.down || 0;
  const total = healthStats?.total || 0;

  return (
    <div className="panel">
      <p style={{ margin: 0, color: '#94a3b8', fontSize: 13 }}>Agent Health</p>
      <h3 style={{ margin: '10px 0 2px' }}>{healthy} online</h3>
      <p style={{ margin: 0, fontSize: 13, color: down > 0 ? '#ef4444' : '#94a3b8' }}>
        {down > 0 ? `${down} endpoint${down > 1 ? 's' : ''} need attention` : 'All endpoints healthy'}
      </p>
    </div>
  );
}

export default function App() {
  return (
    <div className="layout">
      <aside className="sidebar">
        <div className="brand">
          <img 
            src={logoImage} 
            alt="Amana CyberDefense" 
            style={{ 
              maxWidth: '180px', 
              height: 'auto', 
              marginBottom: '8px',
              display: 'block'
            }} 
          />
          <span className="tagline">Unified security & compliance view</span>
        </div>

        <div className="nav-section">
          <span className="nav-title">Overview</span>
          {navLinks.map(link => (
            <NavLink
              key={link.to}
              to={link.to}
              end={link.to === '/'}
              className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
            >
              {link.icon}
              {link.label}
            </NavLink>
          ))}
        </div>

        <AgentHealthPanel />
      </aside>

      <main className="main">
        <Routes>
          <Route path="/" element={<DashboardV2 />} />
          <Route path="/incidents" element={<Incidents />} />
          <Route path="/endpoints" element={<Endpoints />} />
          <Route path="/fichiers" element={<Fichiers />} />
          <Route path="/peripheriques" element={<Peripheriques />} />
          <Route path="/emails" element={<Emails />} />
          <Route path="/clipboard" element={<ClipboardEvents />} />
          <Route path="/screenshots" element={<ScreenshotEvents />} />
          <Route path="/compliance" element={<Compliance />} />
          <Route path="/reporting" element={<Reporting />} />
          <Route path="*" element={<div>Coming soon...</div>} />
        </Routes>
      </main>
    </div>
  );
}