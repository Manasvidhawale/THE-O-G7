export default function Overview({ status, zones, permits, copilot, navigate }) {
  const isIncident = status?.incident_mode;
  const unsafePermits = permits.filter(p => p.risk_validation === 'CRITICAL' || p.risk_validation === 'HIGH').length;
  const workersAtRisk = status?.workers_in_hazard ?? 0;
  const riskScore = status?.overall_risk_score ?? 0;
  const alerts = status?.total_alerts ?? 0;

  const hasAlerts = copilot?.analyses?.length > 0;
  const aiInsight = hasAlerts
    ? copilot.analyses[0]?.narrative || "Critical compound risk detected in Zone A. Methane, CO, pressure anomaly, degraded ventilation, active hot work, and worker presence combine into a high-risk condition."
    : "All zones are operating within safe parameters. The AI engine is continuously monitoring for compound risk patterns across 7 data sources.";

  return (
    <div className="page-content">
      {/* Hero Card */}
      <div className="neu-card-flat p-10 mb-12 text-center fade-up">
        <h1 className="text-gradient" style={{ fontSize: '36px', fontWeight: 800, letterSpacing: '-1px', marginBottom: '8px' }}>
          SafeOps AI
        </h1>
        <p style={{ fontSize: '16px', color: '#94A3B8', fontWeight: 400, marginBottom: '16px' }}>
          Compound Risk Intelligence for Zero-Harm Industrial Operations
        </p>
        <p style={{ fontSize: '13px', color: '#64748B', maxWidth: '680px', margin: '0 auto', lineHeight: '1.7' }}>
          SafeOps AI connects sensors, permits, workers, equipment, and safety rules to detect dangerous combinations before accidents happen.
        </p>
      </div>

      {/* KPI Cards */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '20px', marginBottom: '32px' }}>
        <KPICard
          icon="🎯" label="Overall Risk" value={riskScore} suffix="/100"
          color={isIncident ? '#EF4444' : '#22C55E'}
          note={isIncident ? 'Compound risk active' : 'All zones normal'}
          delay="50ms"
        />
        <KPICard
          icon="🔔" label="Active Alerts" value={alerts}
          color={alerts > 0 ? '#EF4444' : '#22C55E'}
          note={alerts > 0 ? 'Immediate attention' : 'No active alerts'}
          delay="100ms"
        />
        <KPICard
          icon="📋" label="Unsafe Permits" value={unsafePermits}
          color={unsafePermits > 0 ? '#FB923C' : '#22C55E'}
          note={unsafePermits > 0 ? 'AI-flagged conflicts' : 'All permits validated'}
          delay="150ms"
        />
        <KPICard
          icon="👷" label="Workers at Risk" value={workersAtRisk}
          color={workersAtRisk > 0 ? '#EF4444' : '#22C55E'}
          note={workersAtRisk > 0 ? 'In hazard zone' : 'All workers safe'}
          delay="200ms"
        />
      </div>

      {/* Status + AI Insight Row */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '24px', marginBottom: '32px' }}>
        {/* Current Plant Status */}
        <div className="neu-card fade-up" style={{ padding: '32px', animationDelay: '250ms' }}>
          <h3 style={{ fontSize: '11px', color: '#64748B', textTransform: 'uppercase', letterSpacing: '1.2px', fontWeight: 600, marginBottom: '20px' }}>
            Current Plant Status
          </h3>
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '24px' }}>
            <div className={`status-pill ${isIncident ? 'status-pill-critical' : 'status-pill-safe'}`}>
              <span className={`status-dot ${isIncident ? 'status-dot-pulse' : ''}`} style={{ background: isIncident ? '#EF4444' : '#22C55E' }} />
              {isIncident ? 'CRITICAL' : 'SAFE'}
            </div>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
            <InfoRow label="Plant" value="Tata Steel — Jamshedpur Unit" />
            <InfoRow label="Shift" value="Morning (06:00–14:00)" />
            <InfoRow label="Zones Monitored" value="6" />
            <InfoRow label="Data Sources" value="7 connected" />
            <InfoRow label="Workers On-Duty" value={String(status?.workers_on_duty ?? 11)} />
          </div>
        </div>

        {/* Latest AI Insight */}
        <div className="neu-card fade-up" style={{ padding: '32px', animationDelay: '300ms' }}>
          <h3 style={{ fontSize: '11px', color: '#64748B', textTransform: 'uppercase', letterSpacing: '1.2px', fontWeight: 600, marginBottom: '20px', display: 'flex', alignItems: 'center', gap: '8px' }}>
            <span>🤖</span> Latest AI Insight
          </h3>
          <div className="neu-inset" style={{ padding: '24px', marginBottom: '20px' }}>
            <p style={{ fontSize: '14px', color: isIncident ? '#EF4444' : '#94A3B8', lineHeight: '1.8', fontWeight: isIncident ? 500 : 400 }}>
              {aiInsight}
            </p>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <span style={{ fontSize: '11px', color: '#64748B' }}>Confidence:</span>
            <span style={{ fontSize: '13px', color: '#38BDF8', fontWeight: 600 }}>{isIncident ? '94%' : '—'}</span>
          </div>
        </div>
      </div>

      {/* Demo Flow */}
      <div className="neu-card-flat fade-up" style={{ padding: '32px', animationDelay: '350ms' }}>
        <h3 style={{ fontSize: '11px', color: '#64748B', textTransform: 'uppercase', letterSpacing: '1.2px', fontWeight: 600, marginBottom: '24px', textAlign: 'center' }}>
          How SafeOps AI Works
        </h3>
        <div className="flow-steps" style={{ marginBottom: '28px' }}>
          {[
            { icon: '📡', text: 'Monitor Plant' },
            { icon: '⚡', text: 'Detect Compound Risk' },
            { icon: '🧠', text: 'Explain Evidence' },
            { icon: '🚨', text: 'Trigger Response' },
            { icon: '📄', text: 'Generate Report' },
          ].map((step, i) => (
            <span key={i} style={{ display: 'flex', alignItems: 'center' }}>
              <span className="flow-step">
                <span>{step.icon}</span>
                <span>{step.text}</span>
              </span>
              {i < 4 && <span className="flow-arrow">→</span>}
            </span>
          ))}
        </div>
        <div style={{ textAlign: 'center' }}>
          <button className="neu-btn neu-btn-primary" onClick={() => navigate('plantmap')}>
            View Plant Map →
          </button>
        </div>
      </div>
    </div>
  );
}

function KPICard({ icon, label, value, suffix, color, note, delay }) {
  return (
    <div className="kpi-card fade-up" style={{ animationDelay: delay }}>
      <div style={{ position: 'absolute', top: 0, left: 0, right: 0, height: '3px', background: color, borderRadius: '24px 24px 0 0', opacity: 0.6 }} />
      <div className="kpi-icon" style={{ background: `${color}12` }}>
        <span>{icon}</span>
      </div>
      <div className="kpi-value" style={{ color }}>
        {value}{suffix && <span style={{ fontSize: '18px', color: '#64748B', fontWeight: 500 }}>{suffix}</span>}
      </div>
      <div className="kpi-label">{label}</div>
      <div className="kpi-note">{note}</div>
    </div>
  );
}

function InfoRow({ label, value }) {
  return (
    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
      <span style={{ fontSize: '13px', color: '#64748B' }}>{label}</span>
      <span style={{ fontSize: '13px', color: '#F8FAFC', fontWeight: 500 }}>{value}</span>
    </div>
  );
}
