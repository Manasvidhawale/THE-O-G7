export default function ArchitectureDiagram() {
  return (
    <div className="card p-8 max-w-[960px] mx-auto">
      <h2 className="text-xl font-bold text-t1 mb-1">System Architecture</h2>
      <p className="text-[12px] text-t3 mb-8">SafeOps AI — Compound Risk Intelligence Platform</p>

      <div className="space-y-3">
        <Layer color="#3B82F6" title="Data Sources" items={[
          '📡 IoT Sensors', '🖥️ SCADA', '📹 CCTV / Worker Tracking',
          '📋 Permit-to-Work Logs', '⏰ Shift Logs', '🔧 Maintenance Records', '⚖️ Compliance Rules',
        ]} />
        <Arrow />
        <Layer color="#A78BFA" title="AI Intelligence Layer" items={[
          '🔬 Sensor Fusion Engine', '⚡ Compound Risk Detection',
          '🤖 Permit Intelligence Agent', '🧠 Pattern Intelligence (RAG)',
          '✅ Compliance Agent', '🚨 Emergency Orchestrator',
        ]} />
        <Arrow />
        <Layer color="#38BDF8" title="Command Layer" items={[
          '📊 Command Dashboard', '🗺️ Geospatial Heatmap',
          '🤖 AI Safety Copilot', '📄 Incident Reports', '🔔 Alert System',
        ]} />
        <Arrow />
        <Layer color="#22C55E" title="Action Layer" items={[
          '🏃 Evacuation Alerts', '🚫 Permit Suspension',
          '📋 Incident Report Generation', '📊 Compliance Evidence', '💡 Safety Recommendations',
        ]} />
      </div>

      <div className="mt-8 pt-5 border-t border-border">
        <p className="text-[10px] font-semibold text-t3 uppercase tracking-wider mb-3">Technology Stack</p>
        <div className="flex flex-wrap gap-2">
          {['React 19', 'Tailwind CSS v4', 'Node.js', 'Express', 'Rule-Based Scoring Engine',
            'Pattern Matching', 'JSON Mock Data', 'No External APIs'].map(t => (
            <span key={t} className="text-[11px] px-3 py-1.5 rounded-lg bg-bg-surface text-t2 border border-border">{t}</span>
          ))}
        </div>
      </div>
    </div>
  );
}

function Layer({ color, title, items }) {
  return (
    <div className="rounded-xl p-5" style={{ background: `${color}06`, border: `1.5px solid ${color}15` }}>
      <p className="text-[11px] font-bold uppercase tracking-wider mb-3" style={{ color }}>{title}</p>
      <div className="flex flex-wrap gap-2">
        {items.map(item => (
          <span key={item} className="text-[12px] px-3 py-1.5 rounded-lg text-t2" style={{ background: `${color}08` }}>{item}</span>
        ))}
      </div>
    </div>
  );
}

function Arrow() {
  return (
    <div className="flex justify-center py-1">
      <svg width="16" height="12" viewBox="0 0 16 12"><path d="M8 12L0 0h16z" fill="#263244" /></svg>
    </div>
  );
}
