import { getRiskColor } from '../utils/helpers';

export default function CopilotPanel({ copilotData }) {
  if (!copilotData) return null;

  const hasAlerts = copilotData.analyses?.length > 0;
  const analysis = hasAlerts ? copilotData.analyses[0] : null;

  return (
    <div className="h-full flex flex-col p-5">
      {/* Header */}
      <div className="flex items-center gap-3 mb-5 pb-4 border-b border-border">
        <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-primary to-blue-600 flex items-center justify-center text-sm">🤖</div>
        <div className="flex-1">
          <h2 className="text-[14px] font-semibold text-t1">AI Safety Copilot</h2>
          <p className="text-[10px] text-t3">Compound risk analysis engine</p>
        </div>
        <span className={`badge ${hasAlerts ? 'badge-crit' : 'badge-safe'}`}>{copilotData.status}</span>
      </div>

      {/* Body */}
      {!hasAlerts ? (
        <div className="flex-1 flex flex-col items-center justify-center text-center px-4">
          <div className="w-12 h-12 rounded-full bg-safe/10 flex items-center justify-center mb-3">
            <span className="text-xl">🛡️</span>
          </div>
          <p className="text-sm font-medium text-safe">All Systems Normal</p>
          <p className="text-[11px] text-t3 mt-2 leading-relaxed max-w-[260px]">
            All zones are operating within safe parameters. The AI copilot is continuously monitoring for compound risk patterns across 7 data sources.
          </p>
        </div>
      ) : (
        <div className="flex-1 overflow-y-auto space-y-5 pr-1">
          {/* Situation Summary */}
          <Section icon="📋" title="Situation Summary">
            <p className="text-[12px] text-t2 leading-[1.7]">{analysis.narrative}</p>
          </Section>

          {/* Why Dangerous */}
          {analysis.compound_explanation && (
            <Section icon="⚠️" title="Why This Is Dangerous">
              <p className="text-[12px] text-t2 leading-[1.7]">{analysis.compound_explanation}</p>
            </Section>
          )}

          {/* Safety Rules Violated */}
          {analysis.violated_rules?.length > 0 && (
            <Section icon="❌" title="Safety Rules Violated">
              <ul className="space-y-1">
                {analysis.violated_rules.map((r, i) => (
                  <li key={i} className="text-[11px] text-crit flex items-start gap-1.5">
                    <span className="text-crit shrink-0 mt-0.5">✗</span>{r}
                  </li>
                ))}
              </ul>
            </Section>
          )}

          {/* Recommended Actions */}
          {analysis.immediate_actions?.length > 0 && (
            <Section icon="🎯" title="Recommended Actions">
              <ol className="space-y-1.5">
                {analysis.immediate_actions.map((a, i) => (
                  <li key={i} className="text-[11px] text-t2 flex items-start gap-2">
                    <span className="text-primary font-bold shrink-0">{i + 1}.</span>{a}
                  </li>
                ))}
              </ol>
            </Section>
          )}

          {/* Pattern Intelligence */}
          {analysis.pattern_note && (
            <Section icon="🧠" title="Pattern Intelligence">
              <p className="text-[12px] text-primary leading-[1.7]">{analysis.pattern_note}</p>
            </Section>
          )}
        </div>
      )}

      {/* Data Sources Footer */}
      <div className="mt-4 pt-3 border-t border-border">
        <p className="text-[9px] text-t3 uppercase tracking-wider mb-2">Data Sources Analyzed</p>
        <div className="flex flex-wrap gap-1.5">
          {(copilotData.data_sources || ['IoT Sensors', 'SCADA', 'Permit DB', 'Worker Tracking', 'Equipment']).map((s, i) => (
            <span key={i} className="text-[9px] px-2 py-0.5 rounded bg-bg-surface text-t3">{s}</span>
          ))}
        </div>
      </div>
    </div>
  );
}

function Section({ icon, title, children }) {
  return (
    <div>
      <div className="flex items-center gap-1.5 mb-2">
        <span className="text-xs">{icon}</span>
        <h3 className="text-[11px] font-semibold text-t3 uppercase tracking-wider">{title}</h3>
      </div>
      {children}
    </div>
  );
}
