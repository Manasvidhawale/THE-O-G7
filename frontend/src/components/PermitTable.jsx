import { getRiskColor } from '../utils/helpers';

export default function PermitTable({ permits }) {
  if (!permits?.length) return null;

  return (
    <div>
      <div className="overflow-x-auto rounded-xl border border-border">
        <table className="w-full text-[12px]">
          <thead>
            <tr className="bg-bg-surface/60">
              {['Permit ID', 'Type', 'Zone', 'Team', 'Status', 'AI Validation', 'Reason'].map(h => (
                <th key={h} className="text-left py-2.5 px-4 text-[10px] text-t3 font-medium uppercase tracking-wider whitespace-nowrap">{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {permits.map(p => {
              const vColor = getRiskColor(p.risk_validation);
              const flagged = p.risk_validation === 'CRITICAL' || p.risk_validation === 'HIGH';
              return (
                <tr key={p.id}
                  className="border-t border-border/50 transition-colors"
                  style={flagged ? { background: `${vColor}08` } : {}}>
                  <td className="py-2.5 px-4 font-mono font-bold text-t1">{p.id}</td>
                  <td className="py-2.5 px-4 text-t2">{p.type}</td>
                  <td className="py-2.5 px-4 text-t2">{fmtZone(p.zone)}</td>
                  <td className="py-2.5 px-4 text-t2">{p.worker}</td>
                  <td className="py-2.5 px-4">
                    <span className="badge badge-info">{p.status?.toUpperCase()}</span>
                  </td>
                  <td className="py-2.5 px-4">
                    <span className={`badge ${p.risk_validation === 'CRITICAL' ? 'badge-crit' : p.risk_validation === 'HIGH' ? 'badge-high' : 'badge-safe'}`}>
                      {p.risk_validation}
                    </span>
                  </td>
                  <td className="py-2.5 px-4 text-t3 text-[11px] max-w-[280px] truncate">
                    {flagged ? p.risk_reason?.split(' while ').pop() : 'No conflicts'}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {/* Unsafe permit detail */}
      {permits.filter(p => p.risk_validation === 'CRITICAL' || p.risk_validation === 'HIGH').map(p => (
        <div key={`f-${p.id}`} className="mt-3 rounded-xl p-4 border border-crit/15 bg-crit/[0.03] fade-up">
          <div className="flex items-start gap-3">
            <span className="text-sm mt-0.5">🤖</span>
            <div>
              <p className="text-[10px] font-semibold text-t3 uppercase tracking-wider mb-1">AI Permit Analysis — {p.id}</p>
              <p className="text-[12px] text-t2 leading-relaxed">{p.risk_reason}</p>
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}

function fmtZone(id) {
  return { zone_a: 'Zone A', zone_b: 'Zone B', zone_c: 'Zone C', zone_d: 'Zone D', zone_e: 'Zone E', zone_f: 'Zone F' }[id] || id;
}
