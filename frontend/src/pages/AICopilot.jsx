export default function AICopilot({ copilot, status }) {
  const isIncident = status?.incident_mode;
  const hasAlerts = copilot?.analyses?.length > 0;
  const analysis = hasAlerts ? copilot.analyses[0] : null;

  const dataSources = copilot?.data_sources || [
    'IoT Sensors', 'SCADA', 'Permit-to-Work', 'Worker Tracking',
    'Equipment Health', 'Shift Logs', 'Historical Incidents'
  ];

  if (!isIncident || !hasAlerts) {
    return (
      <div className="page-content">
        <h1 className="page-title fade-up">AI Copilot</h1>
        <p className="page-subtitle fade-up" style={{ animationDelay: '50ms' }}>
          Compound risk explanation engine
        </p>
        <div className="neu-card fade-up" style={{ padding: '60px', textAlign: 'center', animationDelay: '100ms' }}>
          <div style={{
            width: '64px', height: '64px', borderRadius: '20px',
            background: 'linear-gradient(135deg, #38BDF8, #2563EB)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            margin: '0 auto 20px',
            boxShadow: '0 8px 24px rgba(56,189,248,0.2)'
          }}>
            <span style={{ fontSize: '28px' }}>🤖</span>
          </div>
          <h3 style={{ fontSize: '20px', fontWeight: 600, color: '#22C55E', marginBottom: '8px' }}>
            All Systems Normal
          </h3>
          <p style={{ fontSize: '14px', color: '#64748B', maxWidth: '480px', margin: '0 auto', lineHeight: '1.7' }}>
            All zones are operating within safe parameters. The AI copilot is continuously monitoring for compound risk patterns across {dataSources.length} data sources.
          </p>
        </div>

        {/* Data Sources */}
        <div className="neu-card-flat fade-up" style={{ padding: '28px', marginTop: '24px', animationDelay: '200ms' }}>
          <p className="section-label">Data Sources Analyzed</p>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '10px' }}>
            {dataSources.map((s, i) => (
              <span key={i} className="evidence-chip" style={{ fontSize: '12px' }}>
                {s}
              </span>
            ))}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="page-content">
      <h1 className="page-title fade-up">AI Copilot</h1>
      <p className="page-subtitle fade-up" style={{ animationDelay: '50ms' }}>
        Compound risk explanation — Critical alert active
      </p>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 360px', gap: '28px' }}>
        {/* Main Content */}
        <div>
          {/* Situation Summary */}
          <div className="copilot-section fade-up" style={{ animationDelay: '100ms' }}>
            <div className="copilot-section-title">
              <span>📋</span> Situation Summary
            </div>
            <p style={{ fontSize: '14px', color: '#F8FAFC', lineHeight: '1.8' }}>
              {analysis.narrative || "Critical compound risk detected in Zone A — Coke Oven Battery. Multiple hazard signals are converging to create an imminent danger."}
            </p>
          </div>

          {/* Why This Is Dangerous */}
          <div className="copilot-section fade-up" style={{ animationDelay: '150ms' }}>
            <div className="copilot-section-title">
              <span>⚠️</span> Why This Is Dangerous
            </div>
            <p style={{ fontSize: '14px', color: '#94A3B8', lineHeight: '1.8' }}>
              {analysis.compound_explanation || "Methane concentration, CO level, degraded ventilation, abnormal pressure, active hot work, and worker presence are occurring together. This combination creates explosion and asphyxiation risk. No individual sensor would trigger a critical alarm, but the compound pattern indicates imminent danger."}
            </p>
          </div>

          {/* Evidence Used */}
          <div className="copilot-section fade-up" style={{ animationDelay: '200ms' }}>
            <div className="copilot-section-title">
              <span>🔬</span> Evidence Used
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '12px' }}>
              {[
                { label: 'CH₄', value: '1.8%', alert: true },
                { label: 'CO', value: '72 ppm', alert: true },
                { label: 'H₂S', value: '18 ppm', alert: true },
                { label: 'Ventilation', value: 'Degraded', alert: true },
                { label: 'Permit', value: 'PTW-102 Hot Work Active', alert: true },
                { label: 'Workers', value: '2 inside Zone A', alert: true },
              ].map((ev, i) => (
                <div key={i} className="neu-card-sm" style={{ padding: '14px 18px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span style={{ fontSize: '12px', color: '#64748B', fontWeight: 500 }}>{ev.label}</span>
                  <span style={{ fontSize: '13px', color: ev.alert ? '#EF4444' : '#94A3B8', fontWeight: 600, fontFamily: 'var(--font-mono)' }}>
                    {ev.value}
                  </span>
                </div>
              ))}
            </div>
          </div>

          {/* Recommended Actions */}
          <div className="copilot-section fade-up" style={{ animationDelay: '250ms' }}>
            <div className="copilot-section-title">
              <span>🎯</span> Recommended Actions
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              {(analysis.immediate_actions || [
                'Suspend hot work permit PTW-102 immediately',
                'Evacuate all workers from Zone A',
                'Notify emergency response team',
                'Restore ventilation systems',
                'Preserve sensor evidence for investigation',
              ]).map((action, i) => (
                <div key={i} style={{ display: 'flex', alignItems: 'flex-start', gap: '12px', padding: '10px 0', borderBottom: '1px solid rgba(255,255,255,0.04)' }}>
                  <span style={{
                    width: '24px', height: '24px', borderRadius: '50%',
                    background: 'linear-gradient(135deg, #38BDF8, #2563EB)',
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    fontSize: '11px', fontWeight: 700, color: 'white', flexShrink: 0
                  }}>
                    {i + 1}
                  </span>
                  <p style={{ fontSize: '13px', color: '#94A3B8', lineHeight: '1.6' }}>{action}</p>
                </div>
              ))}
            </div>
          </div>

          {/* Safety Rules Violated */}
          {analysis.violated_rules?.length > 0 && (
            <div className="copilot-section fade-up" style={{ animationDelay: '300ms' }}>
              <div className="copilot-section-title">
                <span>❌</span> Safety Rules Violated
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                {analysis.violated_rules.map((rule, i) => (
                  <div key={i} style={{ display: 'flex', alignItems: 'flex-start', gap: '8px' }}>
                    <span style={{ color: '#EF4444', fontSize: '12px', flexShrink: 0, marginTop: '2px' }}>✕</span>
                    <p style={{ fontSize: '13px', color: '#EF4444', lineHeight: '1.6' }}>{rule}</p>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Right Sidebar - Data Sources */}
        <div>
          <div className="neu-card fade-up" style={{ padding: '28px', position: 'sticky', top: '20px', animationDelay: '150ms' }}>
            <p className="section-label" style={{ marginBottom: '20px' }}>Data Sources Analyzed</p>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
              {dataSources.map((s, i) => (
                <div key={i} className="neu-inset-sm" style={{ padding: '14px 18px', display: 'flex', alignItems: 'center', gap: '10px' }}>
                  <span style={{
                    width: '8px', height: '8px', borderRadius: '50%',
                    background: '#22C55E',
                    boxShadow: '0 0 6px rgba(34,197,94,0.4)'
                  }} />
                  <span style={{ fontSize: '12px', color: '#94A3B8', fontWeight: 500 }}>{s}</span>
                </div>
              ))}
            </div>

            {/* Pattern Intelligence */}
            {analysis.pattern_note && (
              <div style={{ marginTop: '24px', paddingTop: '20px', borderTop: '1px solid rgba(255,255,255,0.05)' }}>
                <p className="section-label" style={{ marginBottom: '12px' }}>Pattern Intelligence</p>
                <p style={{ fontSize: '12px', color: '#38BDF8', lineHeight: '1.7' }}>
                  🧠 {analysis.pattern_note}
                </p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
