import { getRiskColor } from '../utils/helpers';

export default function SensorTable({ zones }) {
  if (!zones?.length) return null;

  return (
    <div className="overflow-x-auto rounded-xl border border-border">
      <table className="w-full text-[12px]">
        <thead>
          <tr className="bg-bg-surface/60">
            {['Zone', 'CO (ppm)', 'CH₄ (%)', 'H₂S (ppm)', 'Temp (°C)', 'Pressure (bar)', 'Ventilation', 'Risk Level'].map(h => (
              <th key={h} className="text-left py-2.5 px-4 text-[10px] text-t3 font-medium uppercase tracking-wider whitespace-nowrap">{h}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {zones.map(z => {
            const s = z.sensors || {};
            const color = getRiskColor(z.risk_level);
            const isCrit = z.risk_level === 'CRITICAL';
            return (
              <tr key={z.zone_id}
                className="border-t border-border/50 transition-colors"
                style={isCrit ? { background: 'rgba(239,68,68,0.04)' } : {}}>
                <td className="py-2.5 px-4 font-medium text-t1 whitespace-nowrap">{z.zone_name}</td>
                <Cell value={s.co_ppm} alert={s.co_ppm > 50} />
                <Cell value={s.ch4_percent} alert={s.ch4_percent > 1.0} />
                <Cell value={s.h2s_ppm} alert={s.h2s_ppm > 10} />
                <Cell value={s.temperature_c} alert={s.temperature_c > 65} />
                <Cell value={s.pressure_bar} />
                <td className="py-2.5 px-4">
                  <span className={`text-[11px] font-medium ${s.ventilation_status !== 'active' ? 'text-crit' : 'text-t2'}`}>
                    {s.ventilation_status}
                  </span>
                </td>
                <td className="py-2.5 px-4">
                  <span className={`badge ${z.risk_level === 'CRITICAL' ? 'badge-crit' : z.risk_level === 'HIGH' ? 'badge-high' : z.risk_level === 'WARNING' ? 'badge-warn' : 'badge-safe'}`}>
                    {z.risk_level}
                  </span>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}

function Cell({ value, alert }) {
  return (
    <td className="py-2.5 px-4">
      <span className={`font-mono text-[12px] ${alert ? 'text-crit font-bold' : 'text-t2'}`}>{value ?? '--'}</span>
    </td>
  );
}
