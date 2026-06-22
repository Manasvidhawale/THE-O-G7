import { useState } from 'react';
import { api } from '../utils/api';
import { formatDateTime } from '../utils/helpers';

const STEPS = [
  { id: 'permit_suspended', n: 1, label: 'Suspend Permit', icon: '🚫' },
  { id: 'evacuation_triggered', n: 2, label: 'Evacuate Zone', icon: '🏃' },
  { id: 'safety_officer_notified', n: 3, label: 'Notify Officer', icon: '📢' },
  { id: 'response_team_alerted', n: 4, label: 'Alert Team', icon: '🚨' },
  { id: 'equipment_locked', n: 5, label: 'Lock Equipment', icon: '🔒' },
  { id: 'evidence_preserved', n: 6, label: 'Preserve Evidence', icon: '💾' },
  { id: 'report_generated', n: 7, label: 'Generate Report', icon: '📄' },
];

export default function EmergencyResponse({ status, onActionComplete }) {
  const [busy, setBusy] = useState({});
  const isIncident = status?.incident_mode;
  const actions = status?.emergency_actions || {};
  const timestamps = status?.action_timestamps || {};
  const done = Object.values(actions).filter(Boolean).length;

  async function exec(id) {
    setBusy(p => ({ ...p, [id]: true }));
    try { await api.emergencyAction(id); onActionComplete?.(); } catch (e) { console.error(e); }
    finally { setBusy(p => ({ ...p, [id]: false })); }
  }

  async function execAll() {
    for (const s of STEPS) {
      if (!actions[s.id]) { await exec(s.id); await new Promise(r => setTimeout(r, 200)); }
    }
  }

  return (
    <div className={`card p-5 ${isIncident ? 'border-crit/20' : ''}`}>
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-[15px] font-semibold text-t1 flex items-center gap-2">
          {isIncident && <span className="blink text-crit text-xs">●</span>}
          Emergency Response Orchestrator
        </h2>
        {isIncident && <span className="text-[10px] font-bold text-t3">{done}/{STEPS.length}</span>}
      </div>

      {!isIncident ? (
        <div className="text-center py-8">
          <span className="text-2xl">🛡️</span>
          <p className="text-[13px] font-medium text-safe mt-2">Standby</p>
          <p className="text-[11px] text-t3 mt-1">7-step workflow activates during critical events</p>
        </div>
      ) : (
        <>
          {/* Horizontal stepper */}
          <div className="flex items-center gap-1 mb-4 overflow-x-auto pb-1">
            {STEPS.map((s, i) => {
              const completed = actions[s.id];
              return (
                <div key={s.id} className="flex items-center gap-1 shrink-0">
                  <div className="flex flex-col items-center">
                    <div className="w-7 h-7 rounded-full flex items-center justify-center text-[10px] font-bold"
                      style={{ background: completed ? '#22C55E' : '#1E293B', color: completed ? '#0B1120' : '#64748B' }}>
                      {completed ? '✓' : s.n}
                    </div>
                    <span className="text-[8px] text-t3 mt-1 whitespace-nowrap">{s.label}</span>
                  </div>
                  {i < STEPS.length - 1 && (
                    <div className="w-5 h-px mt-[-12px]" style={{ background: completed ? '#22C55E' : '#263244' }} />
                  )}
                </div>
              );
            })}
          </div>

          {/* Step details */}
          <div className="space-y-1.5 mb-4">
            {STEPS.map(s => {
              const completed = actions[s.id];
              const isNext = !completed && STEPS.slice(0, STEPS.indexOf(s)).every(st => actions[st.id]);
              return (
                <div key={s.id} className="flex items-center justify-between py-2 px-3 rounded-lg"
                  style={{ background: completed ? 'rgba(34,197,94,0.04)' : isNext ? 'rgba(56,189,248,0.04)' : 'transparent' }}>
                  <div className="flex items-center gap-2">
                    <span className="text-xs">{s.icon}</span>
                    <span className={`text-[11px] ${completed ? 'text-safe' : 'text-t2'}`}>{s.label}</span>
                  </div>
                  {completed ? (
                    <span className="text-[9px] text-t3 font-mono">{formatDateTime(timestamps[s.id])}</span>
                  ) : (
                    <button onClick={() => exec(s.id)} disabled={busy[s.id] || !isNext}
                      className={`px-3 py-1 rounded-md text-[10px] font-semibold transition-all cursor-pointer
                        ${isNext ? 'bg-primary text-bg hover:opacity-90' : 'bg-bg-surface text-t3 cursor-not-allowed'}`}>
                      {busy[s.id] ? '...' : 'Execute'}
                    </button>
                  )}
                </div>
              );
            })}
          </div>

          <button onClick={execAll}
            className="w-full h-9 rounded-lg text-[11px] font-semibold bg-crit text-white hover:bg-red-500 transition-colors cursor-pointer">
            ⚡ Execute All Steps
          </button>
        </>
      )}
    </div>
  );
}
