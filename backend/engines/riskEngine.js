// Compound Risk Detection Engine
// Implements scoring-based risk assessment with compound risk multipliers

class RiskEngine {
  constructor() {
    this.baseSensorWeights = {
      co_high: { threshold: (v) => v > 50, score: 20, label: 'CO level above safe threshold (>50 ppm)' },
      ch4_high: { threshold: (v) => v > 1.0, score: 25, label: 'Methane level above safe threshold (>1.0%)' },
      h2s_high: { threshold: (v) => v > 10, score: 25, label: 'H2S level above safe threshold (>10 ppm)' },
      temp_high: { threshold: (v) => v > 65, score: 10, label: 'Temperature above safe threshold (>65°C)' },
      pressure_deviation: { threshold: (v) => v > 20, score: 15, label: 'Pressure deviation above 20%' },
      ventilation_issue: { threshold: (v) => v === 'degraded' || v === 'offline', score: 20, label: 'Ventilation system degraded or offline' }
    };

    this.compoundMultipliers = [
      {
        id: 'hot_work_ch4',
        conditions: ['hot_work_active', 'ch4_high'],
        score: 35,
        label: 'Hot work active with high methane — explosion risk',
        intervention: 'Immediately suspend hot work permit and evacuate zone'
      },
      {
        id: 'confined_space_vent',
        conditions: ['confined_space_permit', 'ventilation_issue'],
        score: 35,
        label: 'Confined space entry with degraded ventilation — asphyxiation risk',
        intervention: 'Halt confined space entry and restore ventilation'
      },
      {
        id: 'worker_gas',
        conditions: ['workers_present', 'gas_high'],
        score: 25,
        label: 'Workers present in zone with elevated gas levels — exposure risk',
        intervention: 'Evacuate all workers from affected zone immediately'
      },
      {
        id: 'maintenance_pressure',
        conditions: ['maintenance_ongoing', 'pressure_deviation_flag'],
        score: 20,
        label: 'Maintenance ongoing with abnormal pressure — equipment failure risk',
        intervention: 'Suspend maintenance and stabilize pressure before resuming'
      },
      {
        id: 'shift_alarm',
        conditions: ['shift_change', 'unresolved_alarm'],
        score: 15,
        label: 'Shift change with unresolved alarm — oversight risk',
        intervention: 'Complete alarm resolution before shift handover'
      },
      {
        id: 'restricted_zone_hazard',
        conditions: ['workers_in_restricted', 'active_hazard'],
        score: 25,
        label: 'Personnel detected in restricted zone during active hazard',
        intervention: 'Initiate zone lockdown and personnel evacuation'
      }
    ];
  }

  calculatePressureDeviation(current, nominal) {
    if (!nominal || nominal === 0) return 0;
    return Math.abs((current - nominal) / nominal) * 100;
  }

  assessZoneRisk(zone, permits, workers, equipment, shiftData) {
    const sensors = zone.sensors;
    const zoneId = zone.id;
    let totalScore = 0;
    const triggeringFactors = [];
    const evidence = [];
    const activeConditions = new Set();

    // Base sensor risk scoring
    if (sensors.co_ppm > 50) {
      totalScore += 20;
      triggeringFactors.push(`CO at ${sensors.co_ppm} ppm (threshold: 50 ppm)`);
      evidence.push({ type: 'sensor', metric: 'CO', value: sensors.co_ppm, unit: 'ppm', threshold: 50 });
      activeConditions.add('gas_high');
    }
    if (sensors.ch4_percent > 1.0) {
      totalScore += 25;
      triggeringFactors.push(`Methane at ${sensors.ch4_percent}% (threshold: 1.0%)`);
      evidence.push({ type: 'sensor', metric: 'CH4', value: sensors.ch4_percent, unit: '%', threshold: 1.0 });
      activeConditions.add('ch4_high');
      activeConditions.add('gas_high');
    }
    if (sensors.h2s_ppm > 10) {
      totalScore += 25;
      triggeringFactors.push(`H2S at ${sensors.h2s_ppm} ppm (threshold: 10 ppm)`);
      evidence.push({ type: 'sensor', metric: 'H2S', value: sensors.h2s_ppm, unit: 'ppm', threshold: 10 });
      activeConditions.add('gas_high');
    }
    if (sensors.temperature_c > 65) {
      totalScore += 10;
      triggeringFactors.push(`Temperature at ${sensors.temperature_c}°C (threshold: 65°C)`);
      evidence.push({ type: 'sensor', metric: 'Temperature', value: sensors.temperature_c, unit: '°C', threshold: 65 });
    }

    // Nominal pressures per zone (normal operating pressure)
    const nominalPressures = {
      zone_a: 5.2, zone_b: 12.5, zone_c: 1.0, zone_d: 1.0, zone_e: 8.0, zone_f: 3.0
    };
    const nominalPressure = nominalPressures[zoneId] || 5.0;
    const pressureDeviation = this.calculatePressureDeviation(sensors.pressure_bar, nominalPressure);
    if (pressureDeviation > 20) {
      totalScore += 15;
      triggeringFactors.push(`Pressure deviation at ${pressureDeviation.toFixed(1)}% (threshold: 20%)`);
      evidence.push({ type: 'sensor', metric: 'Pressure', value: sensors.pressure_bar, unit: 'bar', deviation: pressureDeviation.toFixed(1) + '%' });
      activeConditions.add('pressure_deviation_flag');
    }

    if (sensors.ventilation_status === 'degraded' || sensors.ventilation_status === 'offline') {
      totalScore += 20;
      triggeringFactors.push(`Ventilation status: ${sensors.ventilation_status}`);
      evidence.push({ type: 'sensor', metric: 'Ventilation', value: sensors.ventilation_status });
      activeConditions.add('ventilation_issue');
    }

    // Check permits in this zone
    const zonePermits = permits.filter(p => p.zone === zoneId && p.status === 'active');
    zonePermits.forEach(p => {
      evidence.push({ type: 'permit', id: p.id, permit_type: p.type, zone: zoneId });
      if (p.type === 'Hot Work') activeConditions.add('hot_work_active');
      if (p.type === 'Confined Space') activeConditions.add('confined_space_permit');
      if (p.type === 'Maintenance') activeConditions.add('maintenance_ongoing');
    });

    // Check workers in this zone
    const zoneWorkers = workers.filter(w => w.zone === zoneId && w.status === 'active');
    if (zoneWorkers.length > 0) {
      activeConditions.add('workers_present');
      evidence.push({ type: 'workers', count: zoneWorkers.length, names: zoneWorkers.map(w => w.name) });
    }
    if (totalScore > 30 && zoneWorkers.length > 0) {
      activeConditions.add('workers_in_restricted');
      activeConditions.add('active_hazard');
    }

    // Check shift data
    if (shiftData) {
      const activeShift = shiftData.find(s => s.status === 'active');
      if (activeShift && activeShift.pending_alarms > 0) {
        activeConditions.add('unresolved_alarm');
      }
    }

    // Apply compound risk multipliers
    const compoundRisks = [];
    this.compoundMultipliers.forEach(mult => {
      const allMet = mult.conditions.every(c => activeConditions.has(c));
      if (allMet) {
        totalScore += mult.score;
        compoundRisks.push({
          id: mult.id,
          label: mult.label,
          score: mult.score,
          intervention: mult.intervention
        });
        triggeringFactors.push(`[COMPOUND] ${mult.label} (+${mult.score})`);
      }
    });

    // Determine risk level
    let riskLevel;
    if (totalScore >= 86) riskLevel = 'CRITICAL';
    else if (totalScore >= 61) riskLevel = 'HIGH';
    else if (totalScore >= 31) riskLevel = 'WARNING';
    else riskLevel = 'SAFE';

    // Time-to-impact estimate
    let timeToImpact;
    if (riskLevel === 'CRITICAL') timeToImpact = '8-15 minutes';
    else if (riskLevel === 'HIGH') timeToImpact = '30-60 minutes';
    else if (riskLevel === 'WARNING') timeToImpact = '2-4 hours';
    else timeToImpact = 'No immediate risk';

    // Recommended interventions
    const interventions = [];
    if (riskLevel === 'CRITICAL' || riskLevel === 'HIGH') {
      if (activeConditions.has('hot_work_active')) interventions.push('Suspend all hot work permits in this zone');
      if (activeConditions.has('workers_present')) interventions.push('Evacuate all workers from this zone');
      if (activeConditions.has('ventilation_issue')) interventions.push('Restore ventilation to full capacity');
      if (activeConditions.has('gas_high')) interventions.push('Activate gas suppression and monitoring protocols');
      if (activeConditions.has('pressure_deviation_flag')) interventions.push('Stabilize pressure and inspect equipment');
      interventions.push('Notify safety officer and emergency response team');
      interventions.push('Preserve sensor evidence for incident report');
    }
    compoundRisks.forEach(cr => {
      if (!interventions.includes(cr.intervention)) interventions.push(cr.intervention);
    });

    // False negative prevention note
    const falseNegNote = compoundRisks.length > 0
      ? `Traditional single-sensor systems would NOT trigger a critical alarm. ${compoundRisks.length} compound risk pattern(s) detected that individual sensors would miss.`
      : riskLevel !== 'SAFE'
        ? 'Elevated readings detected. Continuous monitoring recommended to catch emerging compound patterns.'
        : 'All readings within normal parameters. Compound monitoring active.';

    return {
      zone_id: zoneId,
      zone_name: zone.name,
      risk_score: Math.min(totalScore, 100),
      risk_level: riskLevel,
      triggering_factors: triggeringFactors,
      compound_risks: compoundRisks,
      evidence,
      interventions,
      time_to_impact: timeToImpact,
      false_negative_note: falseNegNote,
      worker_count: zoneWorkers.length,
      active_permits: zonePermits.length,
      sensors: sensors,
      timestamp: new Date().toISOString()
    };
  }

  // Generate single-sensor baseline comparison
  generateBaselineComparison(zoneAssessment) {
    const sensors = zoneAssessment.sensors;
    if (!sensors) return null;

    const singleSensorAlerts = [];

    // Each sensor evaluated independently
    const gasLevel = sensors.co_ppm > 50 ? 'WARNING' : 'SAFE';
    singleSensorAlerts.push({ sensor: 'Gas Sensor (CO)', value: `${sensors.co_ppm} ppm`, status: gasLevel, reason: sensors.co_ppm > 50 ? 'Above threshold' : 'Within limits' });

    const ch4Level = sensors.ch4_percent > 1.0 ? 'WARNING' : 'SAFE';
    singleSensorAlerts.push({ sensor: 'Gas Sensor (CH4)', value: `${sensors.ch4_percent}%`, status: ch4Level, reason: sensors.ch4_percent > 1.0 ? 'Above threshold' : 'Within limits' });

    const hasPressDev = zoneAssessment.triggering_factors?.some(f => f.includes('Pressure'));
    const pressureLevel = hasPressDev ? 'WARNING' : 'SAFE';
    singleSensorAlerts.push({ sensor: 'Pressure Sensor', value: `${sensors.pressure_bar} bar`, status: pressureLevel, reason: pressureLevel === 'WARNING' ? 'Deviation detected' : 'Within limits' });

    singleSensorAlerts.push({ sensor: 'Permit System', value: zoneAssessment.active_permits > 0 ? 'Active' : 'None', status: 'SAFE', reason: 'Permits evaluated independently' });
    singleSensorAlerts.push({ sensor: 'Worker Tracking', value: `${zoneAssessment.worker_count} workers`, status: 'SAFE', reason: 'Location data only' });

    const compoundStatus = zoneAssessment.risk_level;

    return {
      single_sensor_alerts: singleSensorAlerts,
      compound_status: compoundStatus,
      compound_score: zoneAssessment.risk_score,
      explanation: compoundStatus === 'CRITICAL'
        ? 'Traditional systems would NOT trigger a critical alarm because each individual signal is below its independent shutdown threshold. SafeOps AI detects the dangerous combination of multiple risk factors occurring simultaneously.'
        : compoundStatus === 'HIGH'
          ? 'Individual sensors show warnings but would not escalate to high alert. SafeOps AI combines multiple data sources to reveal the true risk level.'
          : 'Currently, single-sensor and compound analysis are aligned. SafeOps AI continues to monitor for emerging compound patterns.'
    };
  }
}

module.exports = RiskEngine;
