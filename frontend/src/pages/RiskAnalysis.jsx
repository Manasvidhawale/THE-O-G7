import { getRiskColor } from '../utils/helpers';

export default function RiskAnalysis({ zones, status }) {
  const isIncident = status?.incident_mode;
  const critZone = zones.find(z => z.risk_level === 'CRITICAL');
  const topZone = zones.reduce((m, z) => z.risk_score > m.risk_score ? z : m, zones[0]);
  const b = topZone?.baseline_comparison;

  if (!isIncident || !critZone) {
    return (
      <div className="page-content">
        <h1 className="page-title fade-up">Risk Analysis</h1>
        <p className="page-subtitle fade-up" style={{ animationDelay: '50ms' }}>
          Compound risk detection engine
        </p>
        <div className="neu-card fade-up" style={{ padding: '60px', textAlign: 'center', animationDelay: '100ms' }}>
          <span style={{ fontSize: '48px', opacity: 0.4 }}>🛡️</span>
          <h3 style={{ fontSize: '20px', fontWeight: 600, color: '#22C55E', marginTop: '16px' }}>
            No Compound Risk Detected
          </h3>
          <p style={{ fontSize: '14px', color: '#64748B', marginTop: '8px', maxWidth: '480px', margin: '8px auto 0' }}>
            All monitored signals are within safe range. The compound risk engine is continuously analyzing sensor data, permits, and worker positions.
          </p>
        </div>
      </div>
    );
  }

  const evidenceChips = [
    { label: 'Methane High', icon: '🔥' },
    { label: 'CO Elevated', icon: '💨' },
    { label: 'H₂S Elevated', icon: '⚠️' },
    { label: 'Hot Work Active', icon: '🔧' },
    { label: 'Workers Present', icon: '👷' },
    { label: 'Ventilation Degraded', icon: '💨' },
    { label: 'Pressure Anomaly', icon: '📊' },
  ];

  return (
    <div className="page-content">
      <h1 className="page-title fade-up">Risk Analysis</h1>
      <p className="page-subtitle fade-up" style={{ animationDelay: '50ms' }}>
        Compound risk detection — Zone A
      </p>

      {/* Risk Summary Card */}
      <div className="neu-card fade-up" style={{ padding: '36px', marginBottom: '28px', animationDelay: '100ms', borderLeft: '4px solid #EF4444' }}>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '32px', marginBottom: '28px' }}>
          <div>
            <p style={{ fontSize: '11px', color: '#64748B', textTransform: 'uppercase', letterSpacing: '1px', fontWeight: 600, marginBottom: '8px' }}>Zone</p>
            <p style={{ fontSize: '18px', fontWeight: 700, color: '#F8FAFC' }}>Zone A — Coke Oven Battery</p>
          </div>
          <div style={{ textAlign: 'center' }}>
            <p style={{ fontSize: '11px', color: '#64748B', textTransform: 'uppercase', letterSpacing: '1px', fontWeight: 600, marginBottom: '8px' }}>Risk Score</p>
            <p style={{ fontSize: '44px', fontWeight: 800, color: '#EF4444', lineHeight: 1 }}>
              {critZone.risk_score}<span style={{ fontSize: '18px', color: '#64748B' }}>/100</span>
            </p>
          </div>
          <div style={{ textAlign: 'right' }}>
            <p style={{ fontSize: '11px', color: '#64748B', textTransform: 'uppercase', letterSpacing: '1px', fontWeight: 600, marginBottom: '8px' }}>Risk Level</p>
            <span className="badge badge-crit" style={{ fontSize: '12px', padding: '6px 18px' }}>CRITICAL</span>
          </div>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '20px' }}>
          <MetricBox label="Confidence" value="94%" color="#38BDF8" />
          <MetricBox label="Time to Impact" value="8–15 min" color="#FB923C" />
          <MetricBox label="Primary Risk" value="Explosion / Asphyxiation" color="#EF4444" />
        </div>
      </div>

      {/* Evidence Chips */}
      <div className="fade-up" style={{ marginBottom: '28px', animationDelay: '200ms' }}>
        <p className="section-label">Evidence Signals</p>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '10px' }}>
          {evidenceChips.map((chip, i) => (
            <span key={i} className="evidence-chip evidence-chip-crit" style={{ animationDelay: `${250 + i * 40}ms` }}>
              <span>{chip.icon}</span> {chip.label}
            </span>
          ))}
        </div>
      </div>

      {/* Visual Equation */}
      <div className="neu-card fade-up" style={{ padding: '36px', marginBottom: '32px', animationDelay: '300ms' }}>
        <p className="section-label" style={{ textAlign: 'center' }}>Compound Risk Equation</p>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', flexWrap: 'wrap', gap: '12px', marginTop: '16px' }}>
          {[
            'Methane Rise', 'Hot Work Permit', 'Degraded Ventilation', 'Workers Inside', 'Pressure Anomaly'
          ].map((factor, i) => (
            <span key={i} style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
              <span className="evidence-chip" style={{ background: 'rgba(239,68,68,0.08)', color: '#F8FAFC', border: '1px solid rgba(239,68,68,0.15)' }}>
                {factor}
              </span>
              {i < 4 && <span style={{ fontSize: '20px', fontWeight: 700, color: '#38BDF8' }}>+</span>}
            </span>
          ))}
          <span style={{ fontSize: '24px', fontWeight: 700, color: '#38BDF8', padding: '0 8px' }}>=</span>
          <span style={{
            padding: '12px 24px',
            borderRadius: '50px',
            background: 'rgba(239,68,68,0.12)',
            color: '#EF4444',
            fontWeight: 700,
            fontSize: '14px',
            border: '1px solid rgba(239,68,68,0.2)',
            boxShadow: '0 0 20px rgba(239,68,68,0.1)',
          }}>
            ⚠️ Critical Compound Risk
          </span>
        </div>
      </div>

      {/* Traditional vs SafeOps */}
      <div className="fade-up" style={{ animationDelay: '400ms' }}>
        <p className="section-label" style={{ textAlign: 'center', marginBottom: '20px' }}>Traditional Systems vs SafeOps AI</p>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '24px' }}>
          {/* Traditional */}
          <div className="comparison-card" style={{ background: 'var(--neu-card-alt)' }}>
            <h4 style={{ fontSize: '13px', fontWeight: 600, color: '#64748B', textTransform: 'uppercase', letterSpacing: '1px', marginBottom: '24px' }}>
              Traditional Single-Sensor Systems
            </h4>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', marginBottom: '24px' }}>
              {(b?.single_sensor_alerts || [
                { sensor: 'Gas Sensor (CH₄)', value: '1.8%', status: 'WARNING' },
                { sensor: 'Pressure Sensor', value: '3.2 bar', status: 'WARNING' },
                { sensor: 'Permit System', value: 'Active', status: 'SAFE' },
                { sensor: 'Worker Tracking', value: '2 in zone', status: 'SAFE' },
              ]).map((a, i) => (
                <div key={i} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '10px 0', borderBottom: '1px solid rgba(255,255,255,0.04)' }}>
                  <span style={{ fontSize: '13px', color: '#94A3B8' }}>{a.sensor}</span>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                    <span style={{ fontSize: '12px', color: '#64748B', fontFamily: 'var(--font-mono)' }}>{a.value}</span>
                    <span className={`badge ${a.status === 'SAFE' ? 'badge-safe' : 'badge-warn'}`}>{a.status}</span>
                  </div>
                </div>
              ))}
            </div>
            <div className="neu-inset" style={{ padding: '20px', textAlign: 'center' }}>
              <p style={{ fontSize: '10px', color: '#64748B', textTransform: 'uppercase', letterSpacing: '1px', marginBottom: '8px' }}>Final Result</p>
              <p style={{ fontSize: '22px', fontWeight: 700, color: '#22C55E' }}>No Critical Alarm</p>
              <p style={{ fontSize: '11px', color: '#64748B', marginTop: '6px' }}>Each sensor below individual threshold</p>
            </div>
          </div>

          {/* SafeOps AI */}
          <div className="comparison-card" style={{ background: 'var(--neu-card)', borderColor: 'rgba(56,189,248,0.15)' }}>
            <h4 style={{ fontSize: '13px', fontWeight: 600, color: '#38BDF8', textTransform: 'uppercase', letterSpacing: '1px', marginBottom: '24px' }}>
              SafeOps AI Compound Intelligence
            </h4>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', marginBottom: '24px' }}>
              {[
                'Sensor data fused across sources',
                'Permit context cross-checked',
                'Worker exposure confirmed',
                'Ventilation status integrated',
                'Historical pattern matched',
              ].map((item, i) => (
                <div key={i} style={{ display: 'flex', alignItems: 'center', gap: '10px', padding: '10px 0', borderBottom: '1px solid rgba(255,255,255,0.04)' }}>
                  <span style={{ color: '#38BDF8', fontSize: '14px' }}>⚡</span>
                  <span style={{ fontSize: '13px', color: '#94A3B8' }}>{item}</span>
                </div>
              ))}
            </div>
            <div style={{ padding: '20px', textAlign: 'center', borderRadius: '16px', background: 'rgba(239,68,68,0.06)', border: '1px solid rgba(239,68,68,0.12)' }}>
              <p style={{ fontSize: '10px', color: '#64748B', textTransform: 'uppercase', letterSpacing: '1px', marginBottom: '8px' }}>Compound Risk Score</p>
              <p style={{ fontSize: '36px', fontWeight: 800, color: '#EF4444' }}>
                {b?.compound_score || critZone.risk_score}/100
              </p>
              <p style={{ fontSize: '13px', fontWeight: 700, color: '#EF4444', marginTop: '6px' }}>
                🔴 Critical Intervention Triggered
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function MetricBox({ label, value, color }) {
  return (
    <div className="neu-inset-sm" style={{ padding: '16px', textAlign: 'center' }}>
      <p style={{ fontSize: '10px', color: '#64748B', textTransform: 'uppercase', letterSpacing: '1px', marginBottom: '6px' }}>{label}</p>
      <p style={{ fontSize: '16px', fontWeight: 700, color }}>{value}</p>
    </div>
  );
}
