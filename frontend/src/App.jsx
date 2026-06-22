import { useState, useEffect, useCallback } from 'react';
import { api } from './utils/api';
import Overview from './pages/Overview';
import PlantMap from './pages/PlantMap';
import RiskAnalysis from './pages/RiskAnalysis';
import PermitIntelligence from './pages/PermitIntelligence';
import AICopilot from './pages/AICopilot';
import EmergencyResponsePage from './pages/EmergencyResponsePage';
import IncidentReportPage from './pages/IncidentReportPage';
import ArchitecturePage from './pages/ArchitecturePage';

const NAV_ITEMS = [
  { id: 'overview', label: 'Overview', icon: '📊' },
  { id: 'plantmap', label: 'Plant Map', icon: '🗺️' },
  { id: 'risk', label: 'Risk Analysis', icon: '⚡' },
  { id: 'permits', label: 'Permit Intelligence', icon: '📋' },
  { id: 'copilot', label: 'AI Copilot', icon: '🤖' },
  { id: 'emergency', label: 'Emergency Response', icon: '🚨' },
  { id: 'report', label: 'Incident Report', icon: '📄' },
  { id: 'architecture', label: 'Architecture', icon: '🏗️' },
];

export default function App() {
  const [page, setPage] = useState('overview');
  const [status, setStatus] = useState(null);
  const [zones, setZones] = useState([]);
  const [permits, setPermits] = useState([]);
  const [copilot, setCopilot] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [transitioning, setTransitioning] = useState(false);

  const refresh = useCallback(async () => {
    try {
      const [s, z, p, c] = await Promise.all([
        api.getStatus(), api.getZones(), api.getPermits(), api.getCopilot(),
      ]);
      setStatus(s);
      setZones(z.zones || []);
      setPermits(p.permits || []);
      setCopilot(c);
      setError(null);
    } catch { setError('Backend unreachable'); }
    finally { setLoading(false); }
  }, []);

  useEffect(() => { refresh(); const t = setInterval(refresh, 4000); return () => clearInterval(t); }, [refresh]);

  const navigate = useCallback((pageId) => {
    setTransitioning(true);
    setTimeout(() => {
      setPage(pageId);
      setTransitioning(false);
    }, 200);
  }, []);

  const isIncident = status?.incident_mode;

  if (loading) return <Loader />;
  if (error) return <ErrorView error={error} retry={refresh} />;

  const renderPage = () => {
    switch (page) {
      case 'overview':
        return <Overview status={status} zones={zones} permits={permits} copilot={copilot} navigate={navigate} />;
      case 'plantmap':
        return <PlantMap zones={zones} navigate={navigate} />;
      case 'risk':
        return <RiskAnalysis zones={zones} status={status} />;
      case 'permits':
        return <PermitIntelligence permits={permits} status={status} refresh={refresh} />;
      case 'copilot':
        return <AICopilot copilot={copilot} status={status} />;
      case 'emergency':
        return <EmergencyResponsePage status={status} refresh={refresh} navigate={navigate} />;
      case 'report':
        return <IncidentReportPage status={status} refresh={refresh} />;
      case 'architecture':
        return <ArchitecturePage />;
      default:
        return <Overview status={status} zones={zones} permits={permits} copilot={copilot} navigate={navigate} />;
    }
  };

  return (
    <div style={{ display: 'flex', height: '100vh', overflow: 'hidden', background: '#0B1020' }}>
      {/* ─── LEFT SIDEBAR ─── */}
      <nav className="sidebar">
        {/* Logo */}
        <div className="sidebar-logo">
          <div className="sidebar-logo-icon">
            <svg viewBox="0 0 24 24" fill="none" width="24" height="24" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
            </svg>
          </div>
          <div>
            <h1 style={{ fontSize: '16px', fontWeight: 700, color: '#F8FAFC', letterSpacing: '-0.3px' }}>SafeOps AI</h1>
            <p style={{ fontSize: '9px', color: '#64748B', textTransform: 'uppercase', letterSpacing: '1.2px', marginTop: '2px' }}>
              Safety Intelligence
            </p>
          </div>
        </div>

        {/* Navigation */}
        <div className="sidebar-nav">
          {NAV_ITEMS.map(item => (
            <button
              key={item.id}
              className={`nav-item ${page === item.id ? 'active' : ''}`}
              onClick={() => navigate(item.id)}
            >
              <span className="nav-item-icon">{item.icon}</span>
              <span>{item.label}</span>
            </button>
          ))}
        </div>

        {/* Footer */}
        <div style={{ paddingTop: '16px', borderTop: '1px solid rgba(255,255,255,0.05)', marginTop: '12px' }}>
          <p style={{ fontSize: '9px', color: '#64748B', textAlign: 'center', lineHeight: '1.6' }}>
            ET AI Hackathon 2026<br />Team THE-O-G7
          </p>
        </div>
      </nav>

      {/* ─── MAIN AREA ─── */}
      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
        {/* ─── TOP HEADER ─── */}
        <header className="top-header">
          <div className="header-info">
            <div className="header-info-item">
              <span className="header-info-label">Plant</span>
              <span className="header-info-value">Tata Steel — Jamshedpur Unit</span>
            </div>
            <div className="header-info-item">
              <span className="header-info-label">Shift</span>
              <span className="header-info-value">Morning 06:00–14:00</span>
            </div>
            <div className="header-info-item">
              <span className="header-info-label">Workers On-Duty</span>
              <span className="header-info-value">{status?.workers_on_duty ?? 11}</span>
            </div>
            <div className={`status-pill ${isIncident ? 'status-pill-critical' : 'status-pill-safe'}`}>
              <span className={`status-dot ${isIncident ? 'status-dot-pulse' : ''}`}
                style={{ background: isIncident ? '#EF4444' : '#22C55E' }} />
              {isIncident ? 'CRITICAL' : 'SAFE'}
            </div>
          </div>

          <div className="header-actions">
            {!isIncident ? (
              <button
                className="neu-btn neu-btn-sm neu-btn-danger"
                onClick={async () => { await api.simulate(); refresh(); }}
              >
                ⚡ Simulate Incident
              </button>
            ) : (
              <button
                className="neu-btn neu-btn-sm neu-btn-success"
                onClick={async () => { await api.reset(); refresh(); }}
              >
                ↺ Reset Normal
              </button>
            )}
          </div>
        </header>

        {/* ─── PAGE CONTENT ─── */}
        <main style={{
          flex: 1,
          overflow: 'hidden',
          opacity: transitioning ? 0 : 1,
          transform: transitioning ? 'translateY(8px)' : 'translateY(0)',
          transition: 'opacity 0.2s ease, transform 0.2s ease',
        }}>
          <div style={{ height: '100%', overflow: 'auto' }}>
            {renderPage()}
          </div>
        </main>
      </div>
    </div>
  );
}

/* ── Loading Screen ── */
function Loader() {
  return (
    <div style={{
      minHeight: '100vh', background: '#0B1020',
      display: 'flex', alignItems: 'center', justifyContent: 'center',
    }}>
      <div style={{ textAlign: 'center' }} className="fade-up">
        <div style={{
          width: '64px', height: '64px', borderRadius: '20px',
          background: 'linear-gradient(135deg, #38BDF8, #2563EB)',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          margin: '0 auto 20px',
          boxShadow: '0 8px 32px rgba(56,189,248,0.25)',
        }}>
          <svg viewBox="0 0 24 24" fill="none" width="32" height="32" stroke="white" strokeWidth="2">
            <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
          </svg>
        </div>
        <h1 style={{ fontSize: '20px', fontWeight: 700, color: '#F8FAFC', marginBottom: '8px' }}>SafeOps AI</h1>
        <p style={{ fontSize: '12px', color: '#64748B' }}>Initializing Safety Intelligence Engine…</p>
        <div className="loader-ring" style={{ margin: '20px auto 0' }} />
      </div>
    </div>
  );
}

/* ── Error Screen ── */
function ErrorView({ error, retry }) {
  return (
    <div style={{
      minHeight: '100vh', background: '#0B1020',
      display: 'flex', alignItems: 'center', justifyContent: 'center',
    }}>
      <div className="neu-card" style={{ padding: '48px', maxWidth: '440px', textAlign: 'center' }}>
        <span style={{ fontSize: '42px' }}>⚠️</span>
        <h2 style={{ fontSize: '18px', fontWeight: 700, color: '#FACC15', margin: '16px 0 8px' }}>
          Connection Error
        </h2>
        <p style={{ fontSize: '13px', color: '#94A3B8', marginBottom: '20px' }}>{error}</p>
        <div className="neu-inset" style={{ padding: '16px', textAlign: 'left', marginBottom: '24px' }}>
          <pre style={{ fontSize: '12px', color: '#64748B', fontFamily: 'var(--font-mono)', lineHeight: '1.8' }}>
{`cd backend
npm install
npm start`}
          </pre>
        </div>
        <button className="neu-btn neu-btn-primary" onClick={retry}>
          Retry Connection
        </button>
      </div>
    </div>
  );
}
