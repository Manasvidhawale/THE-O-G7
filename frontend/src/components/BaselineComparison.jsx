import { getRiskColor } from '../utils/helpers';

export default function BaselineComparison({ zones }) {
  if (!zones?.length) return null;
  const top = zones.reduce((m, z) => z.risk_score > m.risk_score ? z : m, zones[0]);
  const b = top.baseline_comparison;
  if (!b) return null;

  const isCrit = b.compound_status === 'CRITICAL' || b.compound_status === 'HIGH';
  const compColor = getRiskColor(b.compound_status);

  return (
    <div className="card p-5 fade-up" style={{ animationDelay: '120ms' }}>
      <h2 className="text-[15px] font-semibold text-t1 mb-1">
        Why SafeOps AI Caught What Traditional Systems Missed
      </h2>
      <p className="text-[11px] text-t3 mb-5">Compound intelligence vs. individual sensor thresholds — {top.zone_name}</p>

      <div className="grid grid-cols-2 gap-5">
        {/* Left: Traditional */}
        <div className="rounded-xl p-5 border border-border bg-bg-surface/30">
          <h3 className="text-[12px] font-semibold text-t3 uppercase tracking-wider mb-4">Traditional Single-Sensor Systems</h3>
          <div className="space-y-2 mb-5">
            {b.single_sensor_alerts.map((a, i) => (
              <div key={i} className="flex items-center justify-between py-1.5">
                <span className="text-[12px] text-t2">{a.sensor}</span>
                <div className="flex items-center gap-3">
                  <span className="text-[11px] font-mono text-t3">{a.value}</span>
                  <span className={`badge ${a.status === 'SAFE' ? 'badge-safe' : 'badge-warn'}`}>{a.status}</span>
                </div>
              </div>
            ))}
          </div>
          <div className="pt-4 border-t border-border text-center">
            <p className="text-[10px] text-t3 uppercase tracking-wider mb-1">Final Result</p>
            <p className="text-xl font-bold text-safe">No Critical Alarm</p>
            <p className="text-[10px] text-t3 mt-1">Each sensor below individual threshold</p>
          </div>
        </div>

        {/* Right: SafeOps AI */}
        <div className="rounded-xl p-5 border-2" style={{ borderColor: `${compColor}40`, background: `${compColor}04` }}>
          <h3 className="text-[12px] font-semibold text-primary uppercase tracking-wider mb-4">SafeOps AI Compound Intelligence</h3>
          <div className="space-y-2 mb-5">
            <CompoundRow label="Gas + Pressure + Permit combined" />
            <CompoundRow label="Worker location cross-referenced" />
            <CompoundRow label="Ventilation status fused" />
            <CompoundRow label="Historical pattern matched" />
            <CompoundRow label="Shift context evaluated" />
          </div>
          <div className="pt-4 border-t text-center" style={{ borderColor: `${compColor}20` }}>
            <p className="text-[10px] text-t3 uppercase tracking-wider mb-1">Compound Risk Score</p>
            <p className="text-3xl font-black" style={{ color: compColor }}>{b.compound_score}/100</p>
            <p className="text-sm font-bold mt-1" style={{ color: compColor }}>
              {isCrit ? '🔴 Critical Intervention Triggered' : '✅ Normal Monitoring'}
            </p>
          </div>
        </div>
      </div>

      {/* Explanation */}
      {isCrit && (
        <div className="mt-4 rounded-xl p-4 bg-primary/[0.04] border border-primary/10">
          <p className="text-[12px] text-t2 leading-relaxed">💡 {b.explanation}</p>
        </div>
      )}
    </div>
  );
}

function CompoundRow({ label }) {
  return (
    <div className="flex items-center gap-2 py-1.5">
      <span className="text-primary text-xs">⚡</span>
      <span className="text-[12px] text-t2">{label}</span>
    </div>
  );
}
