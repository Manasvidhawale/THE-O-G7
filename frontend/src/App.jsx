import { useState, useEffect, useCallback } from 'react';
import { api } from './utils/api';
import { getRiskColor, getRiskBadgeClass } from './utils/helpers';
import PlantHeatmap from './components/PlantHeatmap';
import CopilotPanel from './components/SafetyCopilot';
import SensorTable from './components/SensorFeed';
import PermitTable from './components/PermitTable';
import PatternIntelligence from './components/PatternIntelligence';
import ComplianceAudit from './components/ComplianceAudit';
import BaselineComparison from './components/BaselineComparison';
import EmergencyResponse from './components/EmergencyResponse';
import IncidentReport from './components/IncidentReport';
import ArchitectureDiagram from './components/ArchitectureDiagram';

const SECTIONS = [
  { id: 'dashboard', label: 'Dashboard' },
  { id: 'architecture', label: 'Architecture' },
];

export default function App() {
  const [page, setPage] = useState('dashboard');
  const [subTab, setSubTab] = useState('sensors');
  const [status, setStatus] = useState(null);
  const [zones, setZones] = useState([]);
  const [permits, setPermits] = useState([]);
  const [copilot, setCopilot] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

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

  const isIncident = status?.incident_mode;
  const riskColor = getRiskColor(status?.overall_status);

  if (loading) return <Loader />;
  if (error) return <ErrorView error={error} retry={refresh} />;

  // Derived KPIs
  const unsafePermits = permits.filter(p => p.risk_validation === 'CRITICAL' || p.risk_validation === 'HIGH').length;
  const critZone = zones.find(z => z.risk_level === 'CRITICAL');

  return (
    <div className="min-h-screen bg-bg flex flex-col">
      {/* ─── TOP NAV BAR ─── */}
      <header className="h-[72px] bg-bg-card border-b border-border flex items-center justify-between px-6 shrink-0 z-50">
        {/* Left: Logo */}
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-primary to-blue-600 flex items-center justify-center">
            <svg viewBox="0 0 24 24" fill="none" className="w-6 h-6" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
            </svg>
          </div>
          <div>
            <h1 className="text-lg font-bold text-t1 tracking-tight leading-tight">SafeOps AI</h1>
            <p className="text-[10px] text-t3 tracking-widest uppercase leading-tight">Industrial Safety Intelligence Platform</p>
          </div>
        </div>

        {/* Center: Plant Info */}
        <div className="hidden lg:flex items-center gap-8">
          <NavInfo label="Plant" value="Tata Steel – Jamshedpur Unit" />
          <NavInfo label="Shift" value="Morning (06:00–14:00)" />
          <NavInfo label="Workers On-Duty" value={String(status?.workers_on_duty ?? 11)} />
          <div className="flex items-center gap-2">
            <div className={`status-dot ${isIncident ? 'blink' : ''}`} style={{ background: riskColor }} />
            <span className={`badge ${getRiskBadgeClass(status?.overall_status)}`}>{status?.overall_status}</span>
          </div>
        </div>

        {/* Right: Actions */}
        <div className="flex items-center gap-2">
          {SECTIONS.map(s => (
            <button key={s.id} onClick={() => setPage(s.id)}
              className={`tab-btn text-[11px] ${page === s.id ? 'active' : ''}`}>{s.label}</button>
          ))}
          <div className="w-px h-6 bg-border mx-1" />
          {!isIncident ? (
            <button onClick={async () => { await api.simulate(); refresh(); }}
              className="h-9 px-4 rounded-lg text-[11px] font-semibold bg-crit text-white hover:bg-red-500 transition-colors cursor-pointer flex items-center gap-1.5">
              ⚡ Simulate Incident
            </button>
          ) : (
            <button onClick={async () => { await api.reset(); refresh(); }}
              className="h-9 px-4 rounded-lg text-[11px] font-semibold bg-safe text-bg hover:bg-green-400 transition-colors cursor-pointer flex items-center gap-1.5">
              ↺ Reset Normal
            </button>
          )}
        </div>
      </header>

      {/* ─── MAIN CONTENT ─── */}
      {page === 'architecture' ? (
        <main className="flex-1 max-w-[1440px] w-full mx-auto px-6 py-6">
          <ArchitectureDiagram />
        </main>
      ) : (
        <div className="flex-1 flex min-h-0">
          {/* Left: Dashboard */}
          <main className="flex-1 overflow-y-auto px-6 py-5 space-y-5">
            {/* KPI ROW */}
            <div className="grid grid-cols-5 gap-4 fade-up">
              <KPI icon="🎯" label="Overall Risk" value={status?.overall_risk_score ?? 0} sub="/100" color={riskColor}
                note={isIncident ? 'Compound risk active' : 'All zones normal'} border={riskColor} />
              <KPI icon="🔔" label="Active Alerts" value={status?.total_alerts ?? 0} color={status?.total_alerts > 0 ? '#EF4444' : '#22C55E'}
                note={status?.total_alerts > 0 ? 'Immediate attention' : 'No active alerts'} border={status?.total_alerts > 0 ? '#EF4444' : '#22C55E'} />
              <KPI icon="📋" label="Unsafe Permits" value={unsafePermits} color={unsafePermits > 0 ? '#FB923C' : '#22C55E'}
                note={unsafePermits > 0 ? 'AI-flagged conflicts' : 'All permits validated'} border={unsafePermits > 0 ? '#FB923C' : '#22C55E'} />
              <KPI icon="👷" label="Workers at Risk" value={status?.workers_in_hazard ?? 0} color={status?.workers_in_hazard > 0 ? '#EF4444' : '#22C55E'}
                note={status?.workers_in_hazard > 0 ? 'In hazard zone' : 'All workers safe'} border={status?.workers_in_hazard > 0 ? '#EF4444' : '#22C55E'} />
              <KPI icon="🚀" label="Response Ready" value={isIncident ? 'ACTIVE' : 'STANDBY'} color={isIncident ? '#38BDF8' : '#22C55E'}
                note={isIncident ? 'Orchestrator engaged' : '7-step workflow ready'} border={isIncident ? '#38BDF8' : '#22C55E'} />
            </div>

            {/* HEATMAP + ALERT SUMMARY */}
            <div className="grid grid-cols-5 gap-5 fade-up" style={{ animationDelay: '50ms' }}>
              <div className="col-span-3">
                <PlantHeatmap zones={zones} />
              </div>
              <div className="col-span-2">
                <CriticalAlertSummary zone={critZone} isIncident={isIncident} refresh={refresh} />
              </div>
            </div>

            {/* TABBED SECTION */}
            <div className="card p-5 fade-up" style={{ animationDelay: '100ms' }}>
              <div className="flex items-center gap-1 mb-4">
                {[
                  { id: 'sensors', label: 'Sensor Intelligence' },
                  { id: 'permits', label: 'Permit Intelligence' },
                  { id: 'patterns', label: 'Incident Pattern Match' },
                  { id: 'compliance', label: 'Compliance' },
                ].map(t => (
                  <button key={t.id} onClick={() => setSubTab(t.id)}
                    className={`tab-btn ${subTab === t.id ? 'active' : ''}`}>{t.label}</button>
                ))}
              </div>
              {subTab === 'sensors' && <SensorTable zones={zones} />}
              {subTab === 'permits' && <PermitTable permits={permits} />}
              {subTab === 'patterns' && <PatternIntelligence incidentMode={isIncident} />}
              {subTab === 'compliance' && <ComplianceAudit incidentMode={isIncident} />}
            </div>

            {/* BASELINE COMPARISON */}
            <BaselineComparison zones={zones} />

            {/* EMERGENCY + REPORT ROW */}
            <div className="grid grid-cols-2 gap-5 fade-up" style={{ animationDelay: '150ms' }}>
              <EmergencyResponse status={status} onActionComplete={refresh} />
              <IncidentReport incidentMode={isIncident} />
            </div>
          </main>

          {/* RIGHT: AI COPILOT PANEL */}
          <aside className="w-[360px] shrink-0 border-l border-border bg-bg-card overflow-y-auto">
            <CopilotPanel copilotData={copilot} />
          </aside>
        </div>
      )}

      {/* FOOTER */}
      <footer className="h-10 border-t border-border flex items-center justify-center shrink-0">
        <p className="text-[10px] text-t3">SafeOps AI · ET AI Hackathon 2026 · Team THE-O-G7 · Prototype — All data is simulated</p>
      </footer>
    </div>
  );
}

/* ── Sub-components ── */

function NavInfo({ label, value }) {
  return (
    <div>
      <p className="text-[9px] text-t3 uppercase tracking-wider leading-none">{label}</p>
      <p className="text-[12px] text-t2 font-medium leading-tight mt-0.5">{value}</p>
    </div>
  );
}

function KPI({ icon, label, value, sub, color, note, border }) {
  return (
    <div className="card px-4 py-4 relative overflow-hidden" style={{ borderLeft: `3px solid ${border}` }}>
      <div className="flex items-center gap-2 mb-2">
        <span className="text-base">{icon}</span>
        <span className="text-[11px] text-t3 font-medium uppercase tracking-wider">{label}</span>
      </div>
      <div className="flex items-baseline gap-1">
        <span className="text-[28px] font-bold leading-none" style={{ color }}>{value}</span>
        {sub && <span className="text-[13px] text-t3 font-medium">{sub}</span>}
      </div>
      <p className="text-[10px] text-t3 mt-1.5">{note}</p>
    </div>
  );
}

function CriticalAlertSummary({ zone, isIncident, refresh }) {
  if (!isIncident || !zone) {
    return (
      <div className="card p-6 h-full flex flex-col items-center justify-center text-center">
        <div className="w-14 h-14 rounded-full bg-safe/10 flex items-center justify-center mb-3">
          <span className="text-2xl">✅</span>
        </div>
        <p className="text-base font-semibold text-safe">All Clear</p>
        <p className="text-xs text-t3 mt-1 max-w-[240px]">No compound risks detected. All zones operating within safe parameters.</p>
      </div>
    );
  }

  const color = getRiskColor(zone.risk_level);
  const evidenceChips = [
    zone.sensors?.ch4_percent > 1.0 && 'Methane High',
    zone.sensors?.co_ppm > 50 && 'CO Elevated',
    zone.compound_risks?.some(r => r.id === 'hot_work_ch4') && 'Hot Work Active',
    zone.sensors?.ventilation_status !== 'active' && 'Ventilation Degraded',
    zone.worker_count > 0 && 'Workers Present',
    zone.triggering_factors?.some(f => f.includes('Pressure')) && 'Pressure Anomaly',
  ].filter(Boolean);

  return (
    <div className="card p-5 h-full pulse-red border-crit/30 flex flex-col">
      <div className="flex items-center justify-between mb-3">
        <h3 className="text-sm font-semibold text-crit flex items-center gap-2">
          <span className="blink">🔴</span> Critical Compound Risk Detected
        </h3>
      </div>

      <div className="space-y-2 text-[12px] mb-4">
        <Row label="Zone" value={zone.zone_name} />
        <Row label="Risk Score" value={<span className="text-crit font-bold">{zone.risk_score} / 100</span>} />
        <Row label="Time to Impact" value={zone.time_to_impact} />
        <Row label="Confidence" value="94%" />
        <Row label="Primary Risk" value="Explosion / Asphyxiation" vColor="#EF4444" />
        <Row label="Status" value={<span className="badge badge-crit">INTERVENTION REQUIRED</span>} />
      </div>

      {/* Evidence chips */}
      <div className="flex flex-wrap gap-1.5 mb-4">
        {evidenceChips.map((chip, i) => (
          <span key={i} className="text-[10px] font-medium px-2 py-1 rounded-md bg-crit/8 text-crit border border-crit/15">{chip}</span>
        ))}
      </div>

      {/* Action buttons */}
      <div className="mt-auto space-y-2">
        <button onClick={async () => { await api.emergencyAction('permit_suspended'); refresh(); }}
          className="w-full h-9 rounded-lg text-[11px] font-semibold bg-high text-bg-card hover:opacity-90 transition-opacity cursor-pointer">
          🚫 Suspend Permit PTW-102
        </button>
        <div className="grid grid-cols-2 gap-2">
          <button onClick={async () => { await api.emergencyAction('evacuation_triggered'); refresh(); }}
            className="h-9 rounded-lg text-[11px] font-semibold bg-crit text-white hover:opacity-90 transition-opacity cursor-pointer">
            🏃 Evacuate Zone
          </button>
          <button onClick={async () => { await api.emergencyAction('safety_officer_notified'); refresh(); }}
            className="h-9 rounded-lg text-[11px] font-semibold bg-primary text-bg-card hover:opacity-90 transition-opacity cursor-pointer">
            📢 Notify Team
          </button>
        </div>
      </div>
    </div>
  );
}

function Row({ label, value, vColor }) {
  return (
    <div className="flex items-center justify-between">
      <span className="text-t3">{label}</span>
      <span className="text-t1 font-medium" style={vColor ? { color: vColor } : {}}>{value}</span>
    </div>
  );
}

function Loader() {
  return (
    <div className="min-h-screen bg-bg flex items-center justify-center">
      <div className="text-center fade-up">
        <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-primary to-blue-600 flex items-center justify-center mx-auto mb-4">
          <svg viewBox="0 0 24 24" fill="none" className="w-8 h-8" stroke="white" strokeWidth="2">
            <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
          </svg>
        </div>
        <h1 className="text-lg font-bold text-t1">SafeOps AI</h1>
        <p className="text-xs text-t3 mt-1">Initializing Safety Intelligence Engine…</p>
      </div>
    </div>
  );
}

function ErrorView({ error, retry }) {
  return (
    <div className="min-h-screen bg-bg flex items-center justify-center">
      <div className="card p-8 max-w-sm text-center">
        <p className="text-3xl mb-3">⚠️</p>
        <h2 className="text-base font-bold text-warn mb-2">Connection Error</h2>
        <p className="text-xs text-t2 mb-4">{error}</p>
        <pre className="text-left p-3 rounded-lg bg-bg-surface text-[11px] text-t3 font-mono mb-4">cd backend{'\n'}npm install{'\n'}npm start</pre>
        <button onClick={retry} className="h-9 px-6 rounded-lg text-xs font-semibold text-bg bg-primary cursor-pointer hover:opacity-90">Retry</button>
      </div>
    </div>
  );
}
