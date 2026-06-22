import { useState } from 'react';
import { api } from '../utils/api';
import { formatDateTime } from '../utils/helpers';

export default function IncidentReport({ incidentMode }) {
  const [report, setReport] = useState(null);
  const [loading, setLoading] = useState(false);

  async function generate() {
    setLoading(true);
    try { setReport(await api.getIncidentReport()); } catch (e) { console.error(e); }
    finally { setLoading(false); }
  }

  return (
    <div className="card p-5">
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-[15px] font-semibold text-t1">Incident Report</h2>
        {incidentMode && !report && (
          <button onClick={generate} disabled={loading}
            className="h-8 px-4 rounded-lg text-[11px] font-semibold bg-primary text-bg cursor-pointer hover:opacity-90 transition-opacity">
            {loading ? 'Generating...' : '📄 Generate Report'}
          </button>
        )}
      </div>

      {!incidentMode && !report ? (
        <div className="text-center py-8">
          <span className="text-2xl">📋</span>
          <p className="text-[11px] text-t3 mt-2">Report generation available during incidents</p>
        </div>
      ) : report ? (
        <div className="space-y-3 fade-up">
          {/* Report header */}
          <div className="rounded-xl p-4 bg-crit/[0.04] border border-crit/15 text-center">
            <p className="text-[10px] text-t3 uppercase tracking-widest">Preliminary Incident Report</p>
            <p className="text-lg font-bold text-crit mt-1">{report.incident_id}</p>
            <p className="text-[10px] text-t3 mt-1">{formatDateTime(report.generated_at)}</p>
          </div>

          {/* Details grid */}
          <div className="grid grid-cols-2 gap-2">
            {report.affected_zones?.map((z, i) => (
              <div key={i} className="flex items-center justify-between py-2 px-3 rounded-lg bg-bg-surface/50 text-[11px]">
                <span className="text-t2">{z.zone}</span>
                <span className="font-bold text-crit">{z.risk_level} · {z.risk_score}</span>
              </div>
            ))}
          </div>

          {/* Evidence */}
          <div>
            <p className="text-[10px] font-semibold text-t3 uppercase tracking-wider mb-1.5">Evidence</p>
            <div className="flex flex-wrap gap-1.5">
              {report.sensor_evidence?.filter(e => e.type === 'sensor').map((e, i) => (
                <span key={i} className="text-[10px] px-2 py-0.5 rounded bg-bg-surface text-t2 font-mono">{e.metric}: {e.value}{e.unit}</span>
              ))}
            </div>
          </div>

          {/* Actions */}
          <div>
            <p className="text-[10px] font-semibold text-t3 uppercase tracking-wider mb-1.5">Actions Recommended</p>
            {report.recommended_actions?.slice(0, 4).map((a, i) => (
              <p key={i} className="text-[11px] text-t2 mb-0.5">{i + 1}. {a}</p>
            ))}
          </div>

          <p className="text-[10px] text-t3 italic text-center pt-2">{report.note}</p>
        </div>
      ) : (
        <div className="text-center py-8">
          <span className="text-2xl">📋</span>
          <p className="text-[11px] text-t3 mt-2">Click "Generate Report" to create a preliminary incident report</p>
        </div>
      )}
    </div>
  );
}
