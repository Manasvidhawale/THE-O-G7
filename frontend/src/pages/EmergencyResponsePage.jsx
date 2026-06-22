import { useState } from 'react';
import { api } from '../utils/api';
import { formatDateTime } from '../utils/helpers';

const STEPS = [
  { id: 'permit_suspended', n: 1, label: 'Detect Risk', icon: '🔍', desc: 'Compound risk engine identified critical pattern in Zone A' },
  { id: 'permit_suspended', n: 2, label: 'Validate Evidence', icon: '🔬', desc: 'Cross-referenced sensors, permits, and worker positions' },
  { id: 'permit_suspended', n: 3, label: 'Suspend Permit', icon: '🚫', desc: 'Suspend PTW-102 hot work permit in Zone A' },
  { id: 'evacuation_triggered', n: 4, label: 'Evacuate Workers', icon: '🏃', desc: 'Evacuate all 2 workers from Zone A immediately' },
  { id: 'safety_officer_notified', n: 5, label: 'Notify Response Team', icon: '📢', desc: 'Alert safety officer and emergency response team' },
  { id: 'evidence_preserved', n: 6, label: 'Preserve Evidence', icon: '💾', desc: 'Save sensor readings and system state for investigation' },
  { id: 'report_generated', n: 7, label: 'Generate Report', icon: '📄', desc: 'Create preliminary incident report for compliance' },
];

const API_STEPS = [
  { id: 'permit_suspended', n: 1, label: 'Suspend Permit', icon: '🚫' },
  { id: 'evacuation_triggered', n: 2, label: 'Evacuate Zone', icon: '🏃' },
  { id: 'safety_officer_notified', n: 3, label: 'Notify Officer', icon: '📢' },
  { id: 'response_team_alerted', n: 4, label: 'Alert Team', icon: '🚨' },
  { id: 'equipment_locked', n: 5, label: 'Lock Equipment', icon: '🔒' },
  { id: 'evidence_preserved', n: 6, label: 'Preserve Evidence', icon: '💾' },
  { id: 'report_generated', n: 7, label: 'Generate Report', icon: '📄' },
];

export default function EmergencyResponsePage({ status, refresh, navigate }) {
  const [busy, setBusy] = useState({});
  const isIncident = status?.incident_mode;
  const actions = status?.emergency_actions || {};
  const timestamps = status?.action_timestamps || {};
  const done = Object.values(actions).filter(Boolean).length;

  async function exec(id) {
    setBusy(p => ({ ...p, [id]: true }));
    try { await api.emergencyAction(id); refresh?.(); } catch (e) { console.error(e); }
    finally { setBusy(p => ({ ...p, [id]: false })); }
  }

  async function execAll() {
    for (const s of API_STEPS) {
      if (!actions[s.id]) { await exec(s.id); await new Promise(r => setTimeout(r, 300)); }
    }
  }

  if (!isIncident) {
    return (
      <div className="page-content">
        <h1 className="page-title fade-up">Emergency Response</h1>
        <p className="page-subtitle fade-up" style={{ animationDelay: '50ms' }}>
          7-step emergency response orchestrator
        </p>
        <div className="neu-card fade-up" style={{ padding: '60px', textAlign: 'center', animationDelay: '100ms' }}>
          <span style={{ fontSize: '48px', opacity: 0.4 }}>🛡️</span>
          <h3 style={{ fontSize: '20px', fontWeight: 600, color: '#22C55E', marginTop: '16px', marginBottom: '8px' }}>
            Standby
          </h3>
          <p style={{ fontSize: '14px', color: '#64748B', maxWidth: '480px', margin: '0 auto', lineHeight: '1.7' }}>
            The 7-step emergency response workflow will activate when a critical compound risk is detected. All response actions are pre-configured and ready to execute.
          </p>
        </div>

        {/* Preview steps */}
        <div className="neu-card-flat fade-up" style={{ padding: '28px', marginTop: '24px', animationDelay: '200ms' }}>
          <p className="section-label">Response Workflow Preview</p>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
            {STEPS.map((step, i) => (
              <div key={i} style={{
                display: 'flex', alignItems: 'center', gap: '16px',
                padding: '14px 20px', borderRadius: '12px',
                background: 'rgba(255,255,255,0.02)'
              }}>
                <div className="stepper-number pending">{step.n}</div>
                <div style={{ flex: 1 }}>
                  <p style={{ fontSize: '14px', fontWeight: 500, color: '#94A3B8' }}>{step.label}</p>
                  <p style={{ fontSize: '12px', color: '#64748B', marginTop: '2px' }}>{step.desc}</p>
                </div>
                <span className="badge" style={{ background: 'rgba(255,255,255,0.04)', color: '#64748B' }}>Pending</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="page-content">
      <h1 className="page-title fade-up">Emergency Response</h1>
      <p className="page-subtitle fade-up" style={{ animationDelay: '50ms' }}>
        Critical incident — Response orchestrator active · {done}/{API_STEPS.length} complete
      </p>

      {/* Progress Bar */}
      <div className="neu-inset fade-up" style={{ padding: '8px', marginBottom: '28px', animationDelay: '80ms' }}>
        <div style={{
          height: '6px',
          borderRadius: '99px',
          background: done === API_STEPS.length
            ? 'linear-gradient(135deg, #22C55E, #059669)'
            : 'linear-gradient(135deg, #38BDF8, #2563EB)',
          width: `${(done / API_STEPS.length) * 100}%`,
          transition: 'width 0.5s ease-out'
        }} />
      </div>

      {/* Steps */}
      <div className="neu-card-flat fade-up" style={{ padding: '28px', marginBottom: '24px', animationDelay: '100ms' }}>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
          {API_STEPS.map((s, i) => {
            const completed = actions[s.id];
            const isNext = !completed && API_STEPS.slice(0, i).every(st => actions[st.id]);
            const stepStatus = completed ? 'completed' : isNext ? 'ready' : '';

            return (
              <div key={s.id} className={`stepper-item ${stepStatus}`} style={{ position: 'relative' }}>
                {i < API_STEPS.length - 1 && (
                  <div className={`stepper-connector ${completed ? 'completed' : ''}`} />
                )}
                <div className={`stepper-number ${completed ? 'completed' : isNext ? 'ready' : 'pending'}`}>
                  {completed ? '✓' : s.n}
                </div>
                <div style={{ flex: 1 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '4px' }}>
                    <span style={{ fontSize: '16px' }}>{s.icon}</span>
                    <h4 style={{ fontSize: '15px', fontWeight: 600, color: completed ? '#22C55E' : '#F8FAFC' }}>
                      {s.label}
                    </h4>
                  </div>
                  {completed && timestamps[s.id] && (
                    <p style={{ fontSize: '11px', color: '#64748B', fontFamily: 'var(--font-mono)' }}>
                      Completed at {formatDateTime(timestamps[s.id])}
                    </p>
                  )}
                  {isNext && (
                    <p style={{ fontSize: '12px', color: '#38BDF8', marginTop: '4px' }}>Ready to execute</p>
                  )}
                </div>
                <div>
                  {completed ? (
                    <span className="badge badge-safe">Completed</span>
                  ) : (
                    <button
                      className={`neu-btn neu-btn-sm ${isNext ? 'neu-btn-primary' : ''}`}
                      onClick={() => exec(s.id)}
                      disabled={busy[s.id] || !isNext}
                      style={!isNext ? { opacity: 0.4, cursor: 'not-allowed' } : {}}
                    >
                      {busy[s.id] ? 'Executing...' : isNext ? 'Execute' : 'Pending'}
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Action Buttons */}
      <div className="fade-up" style={{ display: 'flex', gap: '16px', animationDelay: '200ms' }}>
        <button className="neu-btn neu-btn-danger" onClick={execAll} style={{ flex: 1 }}>
          ⚡ Execute All Steps
        </button>
        <button className="neu-btn neu-btn-primary" onClick={() => navigate('report')} style={{ flex: 1 }}>
          📄 Generate Report
        </button>
        <button className="neu-btn" onClick={async () => { await api.emergencyAction('safety_officer_notified'); refresh?.(); }}>
          📢 Notify Response Team
        </button>
      </div>
    </div>
  );
}
