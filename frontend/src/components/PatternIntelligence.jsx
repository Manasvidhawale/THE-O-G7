import { useState, useEffect } from 'react';
import { api } from '../utils/api';

export default function PatternIntelligence({ incidentMode }) {
  const [data, setData] = useState(null);
  useEffect(() => { api.getPatterns().then(setData).catch(console.error); }, [incidentMode]);

  if (!data) return null;

  return (
    <div>
      {data.summary && (
        <div className="rounded-xl p-4 mb-4 border border-primary/10 bg-primary/[0.03]">
          <p className="text-[12px] text-t2 leading-relaxed">🧠 {data.summary}</p>
        </div>
      )}

      {data.matches?.length > 0 ? (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-3">
          {data.matches.map((m, i) => (
            <div key={i} className="rounded-xl p-4 bg-bg-surface/50 border border-border fade-up" style={{ animationDelay: `${i * 60}ms` }}>
              <div className="flex items-center justify-between mb-2">
                <span className="font-mono text-[10px] text-primary">{m.incident_id}</span>
                <span className="text-[12px] font-bold text-primary">{m.similarity_score}% match</span>
              </div>
              <p className="text-[12px] font-medium text-t1 mb-1">{m.incident_type}</p>
              <p className="text-[11px] text-t3 mb-3 leading-relaxed">{m.description}</p>

              <div className="flex flex-wrap gap-1 mb-3">
                {m.matching_factors?.map((f, j) => (
                  <span key={j} className="text-[9px] px-2 py-0.5 rounded bg-primary/8 text-primary border border-primary/10">{f}</span>
                ))}
              </div>

              <div className="pt-2 border-t border-border/50">
                <p className="text-[10px] text-t3 uppercase tracking-wider mb-1">Recommendation</p>
                <p className="text-[11px] text-primary leading-relaxed">{m.recommendation}</p>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <p className="text-[12px] text-t3 text-center py-8">No matching historical patterns in current conditions.</p>
      )}
    </div>
  );
}
