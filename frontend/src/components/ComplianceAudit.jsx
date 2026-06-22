import { useState, useEffect } from 'react';
import { api } from '../utils/api';

export default function ComplianceAudit({ incidentMode }) {
  const [data, setData] = useState(null);
  useEffect(() => { api.getCompliance().then(setData).catch(console.error); }, [incidentMode]);
  if (!data) return null;

  const icons = { compliant: '✅', 'non-compliant': '❌', pending: '⏳' };
  const labels = { compliant: 'Passed', 'non-compliant': 'Failed', pending: 'Pending' };
  const colors = { compliant: '#22C55E', 'non-compliant': '#EF4444', pending: '#FACC15' };

  return (
    <div className="space-y-1">
      {data.checklist.map(c => (
        <div key={c.id} className="flex items-center justify-between py-2.5 px-4 rounded-lg hover:bg-bg-surface/30 transition-colors">
          <div className="flex items-center gap-3">
            <span className="text-sm">{icons[c.status]}</span>
            <div>
              <p className="text-[12px] text-t1">{c.item}</p>
              <p className="text-[10px] text-t3">{c.regulation_ref}</p>
            </div>
          </div>
          <span className="text-[10px] font-semibold" style={{ color: colors[c.status] }}>{labels[c.status]}</span>
        </div>
      ))}
    </div>
  );
}
