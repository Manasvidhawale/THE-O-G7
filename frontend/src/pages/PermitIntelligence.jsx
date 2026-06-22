import { api } from '../utils/api';

export default function PermitIntelligence({ permits, status, refresh }) {
  const isIncident = status?.incident_mode;
  const unsafePermits = permits.filter(p => p.risk_validation === 'CRITICAL' || p.risk_validation === 'HIGH');

  const fmtZone = (id) => ({
    zone_a: 'Zone A', zone_b: 'Zone B', zone_c: 'Zone C',
    zone_d: 'Zone D', zone_e: 'Zone E', zone_f: 'Zone F'
  }[id] || id);

  return (
    <div className="page-content">
      <h1 className="page-title fade-up">Permit Intelligence</h1>
      <p className="page-subtitle fade-up" style={{ animationDelay: '50ms' }}>
        AI-powered permit validation against live plant conditions
      </p>

      {/* AI Finding Card */}
      <div className="neu-card fade-up" style={{
        padding: '32px',
        marginBottom: '28px',
        animationDelay: '100ms',
        borderLeft: isIncident ? '4px solid #EF4444' : '4px solid #22C55E'
      }}>
        <div style={{ display: 'flex', alignItems: 'flex-start', gap: '16px' }}>
          <div style={{
            width: '44px', height: '44px', borderRadius: '14px',
            background: isIncident ? 'rgba(239,68,68,0.12)' : 'rgba(34,197,94,0.12)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            fontSize: '20px', flexShrink: 0
          }}>
            🤖
          </div>
          <div>
            <h3 style={{ fontSize: '11px', color: '#64748B', textTransform: 'uppercase', letterSpacing: '1.2px', fontWeight: 600, marginBottom: '10px' }}>
              AI Permit Agent Finding
            </h3>
            <p style={{ fontSize: '14px', color: isIncident ? '#F8FAFC' : '#94A3B8', lineHeight: '1.8' }}>
              {isIncident
                ? "PTW-102 is unsafe because hot work is active in Zone A while methane is above safe threshold, ventilation is degraded, and workers are present. Immediate suspension recommended."
                : "All active permits are currently valid against live plant conditions. No conflicts detected."
              }
            </p>
          </div>
        </div>
      </div>

      {/* Permit Cards */}
      <div className="neu-card-flat fade-up" style={{ padding: '28px', animationDelay: '200ms' }}>
        <h3 style={{ fontSize: '11px', color: '#64748B', textTransform: 'uppercase', letterSpacing: '1.2px', fontWeight: 600, marginBottom: '20px' }}>
          Active Permits
        </h3>

        <table className="neu-table">
          <thead>
            <tr>
              <th>Permit ID</th>
              <th>Type</th>
              <th>Zone</th>
              <th>Status</th>
              <th>AI Validation</th>
              <th>Action</th>
            </tr>
          </thead>
          <tbody>
            {permits.map(p => {
              const flagged = p.risk_validation === 'CRITICAL' || p.risk_validation === 'HIGH';
              return (
                <tr key={p.id} className={flagged ? 'neu-table-row-flagged' : ''}>
                  <td style={{ fontFamily: 'var(--font-mono)', fontWeight: 700, color: '#F8FAFC' }}>{p.id}</td>
                  <td>{p.type}</td>
                  <td>{fmtZone(p.zone)}</td>
                  <td>
                    <span className="badge badge-info">{p.status?.toUpperCase()}</span>
                  </td>
                  <td>
                    <span className={`badge ${
                      p.risk_validation === 'CRITICAL' ? 'badge-crit' :
                      p.risk_validation === 'HIGH' ? 'badge-high' :
                      p.risk_validation === 'WARNING' ? 'badge-warn' : 'badge-safe'
                    }`}>
                      {p.risk_validation === 'CRITICAL' || p.risk_validation === 'HIGH' ? 'UNSAFE' :
                       p.risk_validation === 'WARNING' ? 'WARNING' : 'SAFE'}
                    </span>
                  </td>
                  <td>
                    {flagged ? (
                      <div style={{ display: 'flex', gap: '8px' }}>
                        <button
                          className="neu-btn-xs neu-btn neu-btn-danger"
                          onClick={async () => { await api.emergencyAction('permit_suspended'); refresh?.(); }}
                        >
                          Suspend
                        </button>
                        <button
                          className="neu-btn-xs neu-btn"
                          onClick={async () => { await api.emergencyAction('safety_officer_notified'); refresh?.(); }}
                        >
                          Notify
                        </button>
                      </div>
                    ) : (
                      <span style={{ fontSize: '12px', color: '#64748B' }}>—</span>
                    )}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {/* Unsafe Permit Detail */}
      {unsafePermits.length > 0 && (
        <div className="fade-up" style={{ marginTop: '24px', animationDelay: '300ms' }}>
          {unsafePermits.map(p => (
            <div key={`detail-${p.id}`} className="neu-card" style={{
              padding: '28px',
              borderLeft: '4px solid #EF4444',
              marginBottom: '16px'
            }}>
              <div style={{ display: 'flex', alignItems: 'flex-start', gap: '14px' }}>
                <span style={{ fontSize: '18px' }}>⚠️</span>
                <div>
                  <h4 style={{ fontSize: '14px', fontWeight: 600, color: '#F8FAFC', marginBottom: '8px' }}>
                    Risk Evidence — {p.id}
                  </h4>
                  <p style={{ fontSize: '13px', color: '#94A3B8', lineHeight: '1.8' }}>
                    {p.risk_reason}
                  </p>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
