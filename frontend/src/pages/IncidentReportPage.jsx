import { useState } from 'react';
import { api } from '../utils/api';
import { formatDateTime } from '../utils/helpers';

export default function IncidentReportPage({ status, refresh }) {
  const [report, setReport] = useState(null);
  const [loading, setLoading] = useState(false);
  const [copied, setCopied] = useState(false);
  const isIncident = status?.incident_mode;

  async function generate() {
    setLoading(true);
    try { setReport(await api.getIncidentReport()); } catch (e) { console.error(e); }
    finally { setLoading(false); }
  }

  function copyReport() {
    if (!report) return;
    const text = formatReportText(report);
    navigator.clipboard.writeText(text).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    });
  }

  function downloadReport() {
    if (!report) return;
    const text = formatReportText(report);
    const blob = new Blob([text], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${report.incident_id || 'incident-report'}.txt`;
    a.click();
    URL.revokeObjectURL(url);
  }

  if (!report) {
    return (
      <div className="page-content">
        <h1 className="page-title fade-up">Incident Report</h1>
        <p className="page-subtitle fade-up" style={{ animationDelay: '50ms' }}>
          Automated compliance report generation
        </p>
        <div className="neu-card fade-up" style={{ padding: '60px', textAlign: 'center', animationDelay: '100ms' }}>
          <span style={{ fontSize: '48px', opacity: 0.4 }}>📋</span>
          <h3 style={{ fontSize: '20px', fontWeight: 600, color: '#94A3B8', marginTop: '16px', marginBottom: '8px' }}>
            No Incident Report Generated Yet
          </h3>
          <p style={{ fontSize: '14px', color: '#64748B', maxWidth: '480px', margin: '0 auto 28px', lineHeight: '1.7' }}>
            {isIncident
              ? "A critical incident is active. Generate a preliminary incident report for compliance and investigation."
              : "Report generation is available when a critical incident is detected. Simulate an incident to test this feature."
            }
          </p>
          {isIncident && (
            <button className="neu-btn neu-btn-primary" onClick={generate} disabled={loading}>
              {loading ? (
                <>
                  <span className="loader-ring" style={{ width: '16px', height: '16px', borderWidth: '2px' }} />
                  Generating...
                </>
              ) : (
                '📄 Generate Preliminary Incident Report'
              )}
            </button>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="page-content">
      <h1 className="page-title fade-up">Incident Report</h1>
      <p className="page-subtitle fade-up" style={{ animationDelay: '50ms' }}>
        Preliminary incident report — {report.incident_id}
      </p>

      {/* Report Document */}
      <div className="neu-card scale-in" style={{ padding: '40px', maxWidth: '860px', margin: '0 auto' }}>
        {/* Report Header */}
        <div style={{ textAlign: 'center', marginBottom: '36px', paddingBottom: '28px', borderBottom: '1px solid rgba(255,255,255,0.06)' }}>
          <p style={{ fontSize: '10px', color: '#64748B', textTransform: 'uppercase', letterSpacing: '2px', fontWeight: 600, marginBottom: '12px' }}>
            Preliminary Incident Report
          </p>
          <h2 style={{ fontSize: '24px', fontWeight: 800, color: '#EF4444', marginBottom: '8px' }}>
            {report.incident_id}
          </h2>
          <p style={{ fontSize: '12px', color: '#64748B', fontFamily: 'var(--font-mono)' }}>
            Generated: {formatDateTime(report.generated_at)}
          </p>
        </div>

        {/* Report Body */}
        <div>
          <ReportRow label="Plant" value={report.plant || 'Tata Steel — Jamshedpur Unit'} />
          <ReportRow label="Timestamp" value={formatDateTime(report.generated_at)} />

          {report.affected_zones?.map((z, i) => (
            <ReportRow key={i} label={i === 0 ? 'Affected Zone' : ''} value={
              <span>
                <span style={{ color: '#F8FAFC', fontWeight: 600 }}>{z.zone}</span>
                <span style={{ color: '#64748B', margin: '0 8px' }}>·</span>
                <span style={{ color: '#EF4444', fontWeight: 700 }}>{z.risk_level}</span>
                <span style={{ color: '#64748B', margin: '0 8px' }}>·</span>
                <span style={{ color: '#EF4444', fontFamily: 'var(--font-mono)', fontWeight: 600 }}>{z.risk_score}/100</span>
              </span>
            } />
          ))}

          <div className="divider" />

          {/* Triggering Factors */}
          <div className="report-section">
            <p className="report-label">Triggering Factors</p>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
              {(report.triggering_factors || ['Methane High', 'CO Elevated', 'Hot Work Active', 'Workers Present', 'Ventilation Degraded']).map((f, i) => (
                <span key={i} className="evidence-chip evidence-chip-crit" style={{ fontSize: '11px' }}>{f}</span>
              ))}
            </div>
          </div>

          {/* Sensor Evidence */}
          <div className="report-section">
            <p className="report-label">Sensor Evidence</p>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '10px' }}>
              {report.sensor_evidence?.filter(e => e.type === 'sensor').map((e, i) => (
                <div key={i} className="neu-inset-sm" style={{ padding: '12px 16px', display: 'flex', justifyContent: 'space-between' }}>
                  <span style={{ fontSize: '12px', color: '#64748B' }}>{e.metric}</span>
                  <span style={{ fontSize: '12px', color: '#F8FAFC', fontFamily: 'var(--font-mono)', fontWeight: 600 }}>
                    {e.value}{e.unit}
                  </span>
                </div>
              ))}
            </div>
          </div>

          {/* Active Permits */}
          {report.active_permits_involved && (
            <div className="report-section">
              <p className="report-label">Active Permits Involved</p>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
                {report.active_permits_involved.map((p, i) => (
                  <span key={i} className="evidence-chip evidence-chip-warn" style={{ fontSize: '11px' }}>
                    {typeof p === 'string' ? p : `${p.id} — ${p.type}`}
                  </span>
                ))}
              </div>
            </div>
          )}

          {/* Workers Exposed */}
          <ReportRow label="Workers Exposed" value={report.workers_exposed || '2 workers in Zone A'} />

          <div className="divider" />

          {/* Actions Recommended */}
          <div className="report-section">
            <p className="report-label">Actions Recommended</p>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
              {report.recommended_actions?.map((a, i) => (
                <div key={i} style={{ display: 'flex', alignItems: 'flex-start', gap: '10px' }}>
                  <span style={{ fontSize: '11px', color: '#38BDF8', fontWeight: 700, flexShrink: 0 }}>{i + 1}.</span>
                  <p style={{ fontSize: '13px', color: '#94A3B8' }}>{a}</p>
                </div>
              ))}
            </div>
          </div>

          {/* Compliance Note */}
          {report.note && (
            <div className="report-section">
              <p className="report-label">Compliance Note</p>
              <p style={{ fontSize: '13px', color: '#64748B', fontStyle: 'italic', lineHeight: '1.7' }}>
                {report.note}
              </p>
            </div>
          )}

          {/* AI Summary */}
          {report.ai_summary && (
            <div style={{ marginTop: '20px', padding: '20px', borderRadius: '16px', background: 'rgba(56,189,248,0.06)', border: '1px solid rgba(56,189,248,0.1)' }}>
              <p className="report-label">AI Summary</p>
              <p style={{ fontSize: '13px', color: '#94A3B8', lineHeight: '1.7' }}>
                {report.ai_summary}
              </p>
            </div>
          )}
        </div>

        <div className="divider" />

        {/* Action Buttons */}
        <div style={{ display: 'flex', gap: '12px', justifyContent: 'center' }}>
          <button className="neu-btn neu-btn-primary" onClick={copyReport}>
            {copied ? '✓ Copied!' : '📋 Copy Report'}
          </button>
          <button className="neu-btn" onClick={downloadReport}>
            ⬇️ Download Report
          </button>
          <button className="neu-btn" onClick={() => { setReport(null); }}>
            ↺ Reset Demo
          </button>
        </div>
      </div>
    </div>
  );
}

function ReportRow({ label, value }) {
  if (!label && !value) return null;
  return (
    <div className="report-section" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '12px 0' }}>
      {label && <span className="report-label" style={{ marginBottom: 0, minWidth: '140px' }}>{label}</span>}
      <span className="report-value">{value}</span>
    </div>
  );
}

function formatReportText(report) {
  let text = `PRELIMINARY INCIDENT REPORT\n`;
  text += `===============================\n\n`;
  text += `Incident ID: ${report.incident_id}\n`;
  text += `Generated: ${report.generated_at}\n`;
  text += `Plant: Tata Steel — Jamshedpur Unit\n\n`;

  if (report.affected_zones) {
    text += `AFFECTED ZONES:\n`;
    report.affected_zones.forEach(z => {
      text += `  ${z.zone} — ${z.risk_level} — Score: ${z.risk_score}/100\n`;
    });
    text += `\n`;
  }

  if (report.sensor_evidence) {
    text += `SENSOR EVIDENCE:\n`;
    report.sensor_evidence.filter(e => e.type === 'sensor').forEach(e => {
      text += `  ${e.metric}: ${e.value}${e.unit}\n`;
    });
    text += `\n`;
  }

  if (report.recommended_actions) {
    text += `RECOMMENDED ACTIONS:\n`;
    report.recommended_actions.forEach((a, i) => {
      text += `  ${i + 1}. ${a}\n`;
    });
    text += `\n`;
  }

  if (report.note) {
    text += `NOTE: ${report.note}\n`;
  }

  return text;
}
