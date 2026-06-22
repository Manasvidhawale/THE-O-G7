import { getRiskColor } from '../utils/helpers';

/* Zone layout positions to simulate a plant map */
const ZONE_META = [
  { id: 'zone_a', label: 'Coke Oven Battery', icon: '🏭', gridArea: '1 / 1 / 3 / 3' },
  { id: 'zone_b', label: 'Gas Compressor Area', icon: '⚙️', gridArea: '1 / 3 / 2 / 5' },
  { id: 'zone_c', label: 'Maintenance Bay', icon: '🔧', gridArea: '2 / 3 / 3 / 5' },
  { id: 'zone_d', label: 'Control Room', icon: '🖥️', gridArea: '3 / 1 / 4 / 3' },
  { id: 'zone_e', label: 'Storage Tank Area', icon: '🛢️', gridArea: '3 / 3 / 4 / 5' },
  { id: 'zone_f', label: 'Utility Area', icon: '⚡', gridArea: '4 / 1 / 5 / 5' },
];

export default function PlantHeatmap({ zones }) {
  if (!zones?.length) return null;

  return (
    <div className="card p-5 h-full">
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-[15px] font-semibold text-t1">Plant Geospatial Safety Heatmap</h2>
        <div className="flex items-center gap-3">
          {['SAFE', 'WARNING', 'HIGH', 'CRITICAL'].map(l => (
            <div key={l} className="flex items-center gap-1.5">
              <div className="status-dot" style={{ background: getRiskColor(l) }} />
              <span className="text-[10px] text-t3">{l}</span>
            </div>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-4 gap-3" style={{ gridTemplateRows: 'repeat(4, minmax(0, 1fr))' }}>
        {ZONE_META.map(meta => {
          const z = zones.find(zn => zn.zone_id === meta.id);
          if (!z) return null;
          const color = getRiskColor(z.risk_level);
          const isCrit = z.risk_level === 'CRITICAL';

          return (
            <div key={meta.id}
              className={`rounded-xl p-4 transition-all duration-300 ${isCrit ? 'pulse-red' : ''}`}
              style={{
                gridArea: meta.gridArea,
                background: isCrit ? 'rgba(239,68,68,0.06)' : '#111827',
                border: `1.5px solid ${isCrit ? 'rgba(239,68,68,0.4)' : color + '30'}`,
              }}>
              
              {/* Header */}
              <div className="flex items-center justify-between mb-2.5">
                <div className="flex items-center gap-2">
                  <span className="text-sm">{meta.icon}</span>
                  <span className="text-[12px] font-semibold text-t1">{meta.label}</span>
                </div>
                <span className={`badge ${isCrit ? 'badge-crit' : z.risk_level === 'HIGH' ? 'badge-high' : z.risk_level === 'WARNING' ? 'badge-warn' : 'badge-safe'}`}>
                  {z.risk_level}
                </span>
              </div>

              {/* Readings — compact 2-col */}
              <div className="grid grid-cols-2 gap-x-4 gap-y-1">
                <ZoneReading label="CO" value={`${z.sensors?.co_ppm ?? 0} ppm`} alert={z.sensors?.co_ppm > 50} />
                <ZoneReading label="CH₄" value={`${z.sensors?.ch4_percent ?? 0}%`} alert={z.sensors?.ch4_percent > 1.0} />
                <ZoneReading label="H₂S" value={`${z.sensors?.h2s_ppm ?? 0} ppm`} alert={z.sensors?.h2s_ppm > 10} />
                <ZoneReading label="Temp" value={`${z.sensors?.temperature_c ?? 0}°C`} alert={z.sensors?.temperature_c > 65} />
              </div>

              {/* Footer */}
              <div className="flex items-center justify-between mt-3 pt-2.5 border-t border-border/50 text-[10px] text-t3">
                <span>👷 {z.worker_count}</span>
                <span>📋 {z.active_permits}</span>
                <span className="font-mono font-bold text-[11px]" style={{ color }}>{z.risk_score}/100</span>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

function ZoneReading({ label, value, alert }) {
  return (
    <div className="flex items-center justify-between">
      <span className="text-[10px] text-t3">{label}</span>
      <span className={`text-[11px] font-mono font-medium ${alert ? 'text-crit' : 'text-t2'}`}>{value}</span>
    </div>
  );
}
