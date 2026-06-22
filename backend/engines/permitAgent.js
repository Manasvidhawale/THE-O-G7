// Permit Intelligence Agent
// Validates permits against real-time sensor data and flags dangerous combinations

class PermitAgent {
  constructor() {
    this.rules = [
      {
        permit_type: 'Hot Work',
        sensor_checks: [
          { field: 'ch4_percent', threshold: 0.5, severity: 'CRITICAL', message: 'methane level is above safe threshold for hot work' },
          { field: 'co_ppm', threshold: 35, severity: 'HIGH', message: 'CO level elevated near hot work area' },
          { field: 'h2s_ppm', threshold: 5, severity: 'HIGH', message: 'H2S detected near hot work area' }
        ],
        condition_checks: [
          { condition: 'ventilation_degraded', severity: 'CRITICAL', message: 'ventilation is degraded during hot work' }
        ]
      },
      {
        permit_type: 'Confined Space',
        sensor_checks: [
          { field: 'oxygen_percent', threshold_below: 19.5, severity: 'CRITICAL', message: 'oxygen level is below safe threshold for confined space entry' },
          { field: 'h2s_ppm', threshold: 5, severity: 'HIGH', message: 'H2S detected near confined space' },
          { field: 'co_ppm', threshold: 25, severity: 'HIGH', message: 'CO level elevated near confined space' }
        ],
        condition_checks: [
          { condition: 'ventilation_degraded', severity: 'CRITICAL', message: 'ventilation is degraded during confined space entry' }
        ]
      },
      {
        permit_type: 'Maintenance',
        sensor_checks: [
          { field: 'pressure_bar', deviation_threshold: 15, severity: 'HIGH', message: 'abnormal pressure detected during maintenance' },
          { field: 'vibration_mm_s', threshold: 5, severity: 'HIGH', message: 'elevated vibration during maintenance activity' }
        ],
        condition_checks: []
      },
      {
        permit_type: 'Electrical',
        sensor_checks: [
          { field: 'humidity_percent', threshold: 70, severity: 'HIGH', message: 'high humidity near electrical work area' }
        ],
        condition_checks: [
          { condition: 'water_leakage', severity: 'CRITICAL', message: 'water leakage detected near electrical work' }
        ]
      }
    ];
  }

  validatePermit(permit, zoneSensors) {
    const ruleSet = this.rules.find(r => r.permit_type === permit.type);
    if (!ruleSet) return { ...permit, risk_validation: 'SAFE', risk_reason: 'No specific risk rules for this permit type', flags: [] };

    let maxSeverity = 'SAFE';
    const flags = [];
    const reasons = [];

    // Check sensor conditions
    ruleSet.sensor_checks.forEach(check => {
      const value = zoneSensors[check.field];
      if (value === undefined) return;

      let triggered = false;
      if (check.threshold !== undefined && value > check.threshold) {
        triggered = true;
      }
      if (check.threshold_below !== undefined && value < check.threshold_below) {
        triggered = true;
      }
      if (check.deviation_threshold !== undefined) {
        const nominalPressures = {
          zone_a: 5.2, zone_b: 12.5, zone_c: 1.0, zone_d: 1.0, zone_e: 8.0, zone_f: 3.0
        };
        const nominal = nominalPressures[permit.zone] || 5.0;
        const deviation = nominal > 0 ? Math.abs((value - nominal) / nominal) * 100 : 0;
        if (deviation > check.deviation_threshold) triggered = true;
      }

      if (triggered) {
        flags.push({
          severity: check.severity,
          message: check.message,
          sensor: check.field,
          value: value
        });
        reasons.push(check.message);
        if (this.severityRank(check.severity) > this.severityRank(maxSeverity)) {
          maxSeverity = check.severity;
        }
      }
    });

    // Check condition-based rules
    ruleSet.condition_checks.forEach(check => {
      let triggered = false;
      if (check.condition === 'ventilation_degraded') {
        triggered = zoneSensors.ventilation_status === 'degraded' || zoneSensors.ventilation_status === 'offline';
      }
      if (check.condition === 'water_leakage') {
        triggered = zoneSensors.humidity_percent > 80;
      }

      if (triggered) {
        flags.push({
          severity: check.severity,
          message: check.message,
          condition: check.condition
        });
        reasons.push(check.message);
        if (this.severityRank(check.severity) > this.severityRank(maxSeverity)) {
          maxSeverity = check.severity;
        }
      }
    });

    const riskReason = flags.length > 0
      ? `Permit ${permit.id} is unsafe because ${permit.type.toLowerCase()} is active in ${this.zoneLabel(permit.zone)} while ${reasons.join(', ')}.`
      : `Permit ${permit.id} has been validated. No conflicting conditions detected.`;

    return {
      ...permit,
      risk_validation: maxSeverity,
      risk_reason: riskReason,
      flags
    };
  }

  severityRank(s) {
    const ranks = { 'SAFE': 0, 'WARNING': 1, 'HIGH': 2, 'CRITICAL': 3 };
    return ranks[s] || 0;
  }

  zoneLabel(zoneId) {
    const labels = {
      zone_a: 'Zone A (Coke Oven Battery)',
      zone_b: 'Zone B (Gas Compressor Area)',
      zone_c: 'Zone C (Maintenance Bay)',
      zone_d: 'Zone D (Control Room)',
      zone_e: 'Zone E (Storage Tank Area)',
      zone_f: 'Zone F (Utility Area)'
    };
    return labels[zoneId] || zoneId;
  }
}

module.exports = PermitAgent;
