// Safety Copilot - AI-powered safety analysis and recommendation engine

class SafetyCopilot {
  generateAnalysis(zoneAssessments, permits, workers, patterns) {
    const criticalZones = zoneAssessments.filter(z => z.risk_level === 'CRITICAL');
    const highZones = zoneAssessments.filter(z => z.risk_level === 'HIGH');
    const warningZones = zoneAssessments.filter(z => z.risk_level === 'WARNING');

    if (criticalZones.length === 0 && highZones.length === 0 && warningZones.length === 0) {
      return {
        status: 'SAFE',
        summary: 'All zones operating within normal parameters. No compound risks detected.',
        analyses: [],
        overall_recommendation: 'Continue routine monitoring. All safety systems are functioning normally.',
        data_sources: ['IoT Sensors', 'SCADA System', 'Permit Database', 'Worker Tracking', 'Equipment Monitoring'],
        safety_rules_status: 'All safety rules satisfied'
      };
    }

    const analyses = [];

    criticalZones.forEach(zone => {
      const zonePermits = permits.filter(p => p.zone === zone.zone_id && p.status === 'active');
      const zoneWorkers = workers.filter(w => w.zone === zone.zone_id && w.status === 'active');

      let analysis = `Critical compound risk detected in ${zone.zone_name}. `;

      // Describe what's happening
      const sensorDetails = [];
      if (zone.sensors.ch4_percent > 1.0) sensorDetails.push(`Methane is at ${zone.sensors.ch4_percent}%`);
      if (zone.sensors.co_ppm > 50) sensorDetails.push(`CO is at ${zone.sensors.co_ppm} ppm`);
      if (zone.sensors.h2s_ppm > 10) sensorDetails.push(`H2S is at ${zone.sensors.h2s_ppm} ppm`);
      if (zone.sensors.temperature_c > 65) sensorDetails.push(`temperature is ${zone.sensors.temperature_c}°C`);

      const pressureDev = Math.abs((zone.sensors.pressure_bar - 5.0) / 5.0 * 100);
      if (pressureDev > 20) sensorDetails.push(`pressure deviation is ${pressureDev.toFixed(0)}%`);
      if (zone.sensors.ventilation_status !== 'active') sensorDetails.push(`ventilation is ${zone.sensors.ventilation_status}`);

      analysis += sensorDetails.join(', ');

      if (zonePermits.length > 0) {
        analysis += `, and ${zonePermits.map(p => `${p.type.toLowerCase()} permit ${p.id}`).join(', ')} ${zonePermits.length > 1 ? 'are' : 'is'} active`;
      }

      analysis += '. ';

      if (zoneWorkers.length > 0) {
        analysis += `${zoneWorkers.length} worker${zoneWorkers.length > 1 ? 's are' : ' is'} currently inside the affected zone. `;
      }

      // Why it's dangerous
      analysis += 'Individually, each signal may appear manageable, but together they indicate ';
      const risks = [];
      if (zone.sensors.ch4_percent > 1.0 && zonePermits.some(p => p.type === 'Hot Work')) risks.push('high explosion');
      if (zone.sensors.co_ppm > 50 || zone.sensors.h2s_ppm > 10) risks.push('toxic exposure');
      if (zone.sensors.ventilation_status !== 'active') risks.push('asphyxiation');
      if (pressureDev > 20) risks.push('equipment failure');
      analysis += risks.join(' and ') + ' risk. ';

      // Recommended actions
      analysis += 'Recommended action: ';
      const actions = [];
      if (zonePermits.some(p => p.type === 'Hot Work')) actions.push('suspend hot work permit');
      actions.push(`evacuate ${zone.zone_name}`);
      actions.push('notify emergency response team');
      actions.push('preserve sensor evidence');
      analysis += actions.join(', ') + '.';

      // Safety rules violated
      const violatedRules = [];
      if (zone.sensors.ch4_percent > 1.0 && zonePermits.some(p => p.type === 'Hot Work')) violatedRules.push('OISD-STD-116: No hot work when flammable gas exceeds LEL');
      if (zone.sensors.ventilation_status !== 'active') violatedRules.push('DGMS-TECH-07: Adequate ventilation required during operations');
      if (zone.sensors.co_ppm > 50) violatedRules.push('DGMS-CIRC-03: CO exposure limit exceeded');
      if (zoneWorkers.length > 0 && zone.risk_score >= 86) violatedRules.push('FA-SEC-41B: Workers must be evacuated during critical hazard');

      analyses.push({
        zone: zone.zone_name,
        zone_id: zone.zone_id,
        risk_level: zone.risk_level,
        risk_score: zone.risk_score,
        narrative: analysis,
        what_is_happening: `Multiple hazardous conditions detected simultaneously in ${zone.zone_name}`,
        why_dangerous: `Compound interaction of ${zone.compound_risks.length} risk patterns creates ${risks.join(', ')} hazard`,
        data_sources: ['IoT Gas Sensors', 'SCADA Pressure/Temperature', 'Permit-to-Work System', 'Worker GPS Tracking', 'Equipment Health Monitor', 'Ventilation SCADA'],
        immediate_actions: zone.interventions,
        violated_rules: violatedRules,
        safety_officer_actions: [
          'Verify evacuation of all personnel from affected zone',
          'Confirm all hot work and maintenance permits are suspended',
          'Ensure emergency response team is en route',
          'Monitor adjacent zones for hazard spread',
          'Document timeline and sensor evidence for investigation',
          'Prepare preliminary incident notification for management'
        ]
      });
    });

    highZones.forEach(zone => {
      analyses.push({
        zone: zone.zone_name,
        zone_id: zone.zone_id,
        risk_level: zone.risk_level,
        risk_score: zone.risk_score,
        narrative: `Elevated compound risk in ${zone.zone_name}. Risk score: ${zone.risk_score}. ${zone.triggering_factors.length} risk factors active. Monitoring escalation potential.`,
        what_is_happening: `Elevated readings detected in ${zone.zone_name}`,
        why_dangerous: `Multiple readings approaching thresholds with potential for compound escalation`,
        data_sources: ['IoT Sensors', 'SCADA', 'Permit System'],
        immediate_actions: zone.interventions,
        violated_rules: [],
        safety_officer_actions: ['Increase monitoring frequency', 'Review active permits in zone', 'Prepare contingency response']
      });
    });

    return {
      status: criticalZones.length > 0 ? 'CRITICAL' : highZones.length > 0 ? 'HIGH' : 'WARNING',
      summary: criticalZones.length > 0
        ? `CRITICAL: ${criticalZones.length} zone(s) with critical compound risk. Immediate action required.`
        : `ELEVATED: ${highZones.length} zone(s) with high risk. Enhanced monitoring active.`,
      analyses,
      overall_recommendation: criticalZones.length > 0
        ? 'Initiate emergency response protocol. Suspend affected permits, evacuate affected zones, and activate incident command.'
        : 'Increase monitoring frequency and review active permits in elevated zones.',
      data_sources: ['IoT Sensors (Gas/Temp/Pressure)', 'SCADA Control System', 'Permit-to-Work Database', 'Worker GPS/RFID Tracking', 'Equipment Health System', 'Shift Management System', 'Historical Incident Database'],
      safety_rules_status: criticalZones.length > 0 ? 'Multiple safety rule violations detected' : 'Monitoring for potential violations',
      pattern_intelligence: patterns
    };
  }
}

module.exports = SafetyCopilot;
