import { useState } from 'react';
import { getRiskColor } from '../utils/helpers';

const ZONE_META = [
  { id: 'zone_a', name: 'Zone A', label: 'Coke Oven Battery', icon: '🏭' },
  { id: 'zone_b', name: 'Zone B', label: 'Gas Compressor Area', icon: '⚙️' },
  { id: 'zone_c', name: 'Zone C', label: 'Maintenance Bay', icon: '🔧' },
  { id: 'zone_d', name: 'Zone D', label: 'Control Room', icon: '🖥️' },
  { id: 'zone_e', name: 'Zone E', label: 'Storage Tank Area', icon: '🛢️' },
  { id: 'zone_f', name: 'Zone F', label: 'Utility Area', icon: '⚡' },
];

export default function PlantMap({ zones, navigate }) {
  const [selectedZone, setSelectedZone] = useState(null);

  const selected = selectedZone
    ? zones.find(z => z.zone_id === selectedZone)
    : null;

  const getZoneClass = (riskLevel) => {
    if (riskLevel === 'CRITICAL') return 'zone-critical';
    if (riskLevel === 'HIGH' || riskLevel === 'WARNING') return 'zone-warning';
    return 'zone-safe';
  };

  return (
    <div className="page-content">
      <h1 className="page-title fade-up">Plant Map</h1>
      <p className="page-subtitle fade-up" style={{ animationDelay: '50ms' }}>
        Tata Steel — Jamshedpur Unit · Live zone monitoring
      </p>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 380px', gap: '28px' }}>
        {/* Zone Grid */}
        <div>
          {/* Legend */}
          <div className="fade-up" style={{ display: 'flex', gap: '20px', marginBottom: '20px', animationDelay: '80ms' }}>
            {['SAFE', 'WARNING', 'CRITICAL'].map(l => (
              <div key={l} style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <span className="status-dot" style={{ background: getRiskColor(l) }} />
                <span style={{ fontSize: '11px', color: '#64748B', fontWeight: 500 }}>{l}</span>
              </div>
            ))}
          </div>

          {/* Zone Cards Grid */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gridTemplateRows: 'repeat(2, 1fr)', gap: '16px' }}>
            {ZONE_META.map((meta, idx) => {
              const z = zones.find(zn => zn.zone_id === meta.id);
              if (!z) return null;
              const color = getRiskColor(z.risk_level);
              const isSelected = selectedZone === meta.id;
              const isCrit = z.risk_level === 'CRITICAL';

              return (
                <div
                  key={meta.id}
                  className={`zone-card ${getZoneClass(z.risk_level)} ${isSelected ? 'zone-selected' : ''} fade-up`}
                  style={{ animationDelay: `${100 + idx * 60}ms` }}
                  onClick={() => setSelectedZone(meta.id)}
                >
                  {/* Header */}
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '16px' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                      <span style={{ fontSize: '22px' }}>{meta.icon}</span>
                      <div>
                        <p style={{ fontSize: '13px', fontWeight: 600, color: '#F8FAFC' }}>{meta.name}</p>
                        <p style={{ fontSize: '11px', color: '#64748B' }}>{meta.label}</p>
                      </div>
                    </div>
                  </div>

                  {/* Risk Badge */}
                  <div style={{ marginBottom: '16px' }}>
                    <span className={`badge ${isCrit ? 'badge-crit' : z.risk_level === 'WARNING' ? 'badge-warn' : 'badge-safe'}`}>
                      {z.risk_level}
                    </span>
                  </div>

                  {/* Stats */}
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                      <span style={{ fontSize: '12px' }}>👷</span>
                      <span style={{ fontSize: '12px', color: '#94A3B8', fontWeight: 500 }}>{z.worker_count}</span>
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                      <span style={{ fontSize: '12px' }}>📋</span>
                      <span style={{ fontSize: '12px', color: '#94A3B8', fontWeight: 500 }}>{z.active_permits}</span>
                    </div>
                    <span style={{ fontSize: '14px', fontWeight: 700, color, fontFamily: 'var(--font-mono)' }}>
                      {z.risk_score}
                    </span>
                  </div>

                  {/* Sensor indicator */}
                  <div style={{ marginTop: '14px', paddingTop: '14px', borderTop: '1px solid rgba(255,255,255,0.05)' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '11px' }}>
                      <span style={{ color: '#64748B' }}>CH₄</span>
                      <span style={{ color: z.sensors?.ch4_percent > 1.0 ? '#EF4444' : '#94A3B8', fontWeight: 500, fontFamily: 'var(--font-mono)' }}>
                        {z.sensors?.ch4_percent ?? 0}%
                      </span>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Selected Zone Summary */}
        <div>
          <div className="neu-card fade-up" style={{ padding: '32px', animationDelay: '400ms', position: 'sticky', top: '20px' }}>
            <h3 style={{ fontSize: '11px', color: '#64748B', textTransform: 'uppercase', letterSpacing: '1.2px', fontWeight: 600, marginBottom: '24px' }}>
              Zone Details
            </h3>

            {selected ? (
              <div className="scale-in">
                <div style={{ textAlign: 'center', marginBottom: '24px' }}>
                  <span style={{ fontSize: '32px' }}>{ZONE_META.find(m => m.id === selected.zone_id)?.icon}</span>
                  <h4 style={{ fontSize: '18px', fontWeight: 700, color: '#F8FAFC', marginTop: '8px' }}>
                    {selected.zone_name}
                  </h4>
                </div>

                <div className="neu-inset" style={{ padding: '20px', marginBottom: '20px' }}>
                  <div style={{ textAlign: 'center', marginBottom: '16px' }}>
                    <span style={{ fontSize: '38px', fontWeight: 800, color: getRiskColor(selected.risk_level) }}>
                      {selected.risk_score}
                    </span>
                    <span style={{ fontSize: '16px', color: '#64748B' }}>/100</span>
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'center' }}>
                    <span className={`badge ${selected.risk_level === 'CRITICAL' ? 'badge-crit' : selected.risk_level === 'WARNING' ? 'badge-warn' : 'badge-safe'}`}>
                      {selected.risk_level}
                    </span>
                  </div>
                </div>

                <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', marginBottom: '24px' }}>
                  <DetailRow label="Workers Inside" value={selected.worker_count} />
                  <DetailRow label="Active Permits" value={selected.active_permits} />
                  <DetailRow label="Main Hazard" value={selected.risk_level === 'CRITICAL' ? 'Explosion / Asphyxiation' : 'None'} />
                  <DetailRow label="Ventilation" value={selected.sensors?.ventilation_status || 'active'} />
                </div>

                <button
                  className="neu-btn neu-btn-primary"
                  style={{ width: '100%' }}
                  onClick={() => navigate('risk')}
                >
                  Analyze Risk →
                </button>
              </div>
            ) : (
              <div style={{ textAlign: 'center', padding: '40px 0' }}>
                <span style={{ fontSize: '36px', opacity: 0.4 }}>🗺️</span>
                <p style={{ fontSize: '13px', color: '#64748B', marginTop: '12px' }}>
                  Click a zone to view details
                </p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

function DetailRow({ label, value }) {
  return (
    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
      <span style={{ fontSize: '13px', color: '#64748B' }}>{label}</span>
      <span style={{ fontSize: '13px', color: '#F8FAFC', fontWeight: 500 }}>{value}</span>
    </div>
  );
}
