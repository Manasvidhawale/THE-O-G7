export default function ArchitecturePage() {
  const layers = [
    {
      title: 'Data Sources',
      color: '#3B82F6',
      items: [
        { icon: '📡', label: 'IoT Sensors' },
        { icon: '🖥️', label: 'SCADA' },
        { icon: '📹', label: 'CCTV / Worker Tracking' },
        { icon: '📋', label: 'Permit-to-Work Logs' },
        { icon: '⏰', label: 'Shift Logs' },
        { icon: '🔧', label: 'Maintenance Records' },
      ],
    },
    {
      title: 'AI Intelligence Layer',
      color: '#A78BFA',
      items: [
        { icon: '🔬', label: 'Sensor Fusion Engine' },
        { icon: '⚡', label: 'Compound Risk Detection' },
        { icon: '🤖', label: 'Permit Intelligence Agent' },
        { icon: '🧠', label: 'Pattern Intelligence Agent' },
        { icon: '✅', label: 'Compliance Agent' },
      ],
    },
    {
      title: 'Application Layer',
      color: '#38BDF8',
      items: [
        { icon: '📊', label: 'Overview' },
        { icon: '🗺️', label: 'Plant Map' },
        { icon: '📈', label: 'Risk Analysis' },
        { icon: '🤖', label: 'AI Copilot' },
        { icon: '🚨', label: 'Emergency Orchestrator' },
      ],
    },
    {
      title: 'Action Layer',
      color: '#22C55E',
      items: [
        { icon: '🚫', label: 'Permit Suspension' },
        { icon: '🏃', label: 'Evacuation Alerts' },
        { icon: '📢', label: 'Response Notification' },
        { icon: '📄', label: 'Incident Report' },
        { icon: '📊', label: 'Compliance Evidence' },
      ],
    },
  ];

  return (
    <div className="page-content">
      <h1 className="page-title fade-up">Architecture</h1>
      <p className="page-subtitle fade-up" style={{ animationDelay: '50ms' }}>
        SafeOps AI — Compound Risk Intelligence Platform
      </p>

      <div style={{ maxWidth: '920px', margin: '0 auto' }}>
        {/* Architecture Layers */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '0' }}>
          {layers.map((layer, layerIdx) => (
            <div key={layer.title}>
              {/* Layer Card */}
              <div
                className="arch-layer fade-up"
                style={{
                  animationDelay: `${100 + layerIdx * 80}ms`,
                  background: `${layer.color}06`,
                  borderColor: `${layer.color}15`,
                }}
              >
                <p style={{
                  fontSize: '11px',
                  fontWeight: 700,
                  color: layer.color,
                  textTransform: 'uppercase',
                  letterSpacing: '1.5px',
                  marginBottom: '18px',
                }}>
                  {layer.title}
                </p>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '10px' }}>
                  {layer.items.map(item => (
                    <span
                      key={item.label}
                      className="arch-item"
                      style={{
                        background: `${layer.color}08`,
                        color: '#94A3B8',
                      }}
                    >
                      <span>{item.icon}</span>
                      <span>{item.label}</span>
                    </span>
                  ))}
                </div>
              </div>

              {/* Arrow between layers */}
              {layerIdx < layers.length - 1 && (
                <div className="arch-arrow fade-up" style={{ animationDelay: `${140 + layerIdx * 80}ms` }}>
                  <svg width="24" height="20" viewBox="0 0 24 20" fill="none">
                    <path d="M12 0V16M12 16L5 9M12 16L19 9" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                </div>
              )}
            </div>
          ))}
        </div>

        {/* Technology Stack */}
        <div className="neu-card-flat fade-up" style={{ padding: '32px', marginTop: '32px', animationDelay: '500ms' }}>
          <p className="section-label" style={{ marginBottom: '18px' }}>Technology Stack</p>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '10px' }}>
            {[
              'React 19', 'Tailwind CSS v4', 'Node.js', 'Express',
              'Rule-Based Scoring Engine', 'Pattern Matching',
              'JSON Mock Data', 'No External APIs',
            ].map(tech => (
              <span key={tech} className="evidence-chip" style={{ fontSize: '12px' }}>
                {tech}
              </span>
            ))}
          </div>
        </div>

        {/* Innovation Highlight */}
        <div className="neu-card fade-up" style={{
          padding: '32px',
          marginTop: '24px',
          animationDelay: '600ms',
          borderLeft: '4px solid #38BDF8',
        }}>
          <h4 style={{ fontSize: '15px', fontWeight: 600, color: '#38BDF8', marginBottom: '12px' }}>
            💡 Key Innovation
          </h4>
          <p style={{ fontSize: '14px', color: '#94A3B8', lineHeight: '1.8' }}>
            SafeOps AI's compound risk detection engine goes beyond single-sensor threshold monitoring. By fusing data from IoT sensors, SCADA, permits, worker tracking, equipment status, and historical incidents, it detects dangerous combinations that no individual system would flag — preventing accidents before they happen.
          </p>
        </div>
      </div>
    </div>
  );
}
