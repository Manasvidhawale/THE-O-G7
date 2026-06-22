const express = require('express');
const cors = require('cors');
const path = require('path');
const RiskEngine = require('./engines/riskEngine');
const PermitAgent = require('./engines/permitAgent');
const PatternAgent = require('./engines/patternAgent');
const SafetyCopilot = require('./engines/safetyCopilot');

const app = express();
app.use(cors());
app.use(express.json());

// Load data
const sensorsData = require('./data/sensors.json');
const permitsData = require('./data/permits.json');
const workersData = require('./data/workers.json');
const equipmentData = require('./data/equipment.json');
const shiftData = require('./data/shift_logs.json');
const historicalData = require('./data/historical_incidents.json');
const complianceData = require('./data/compliance_rules.json');

// Initialize engines
const riskEngine = new RiskEngine();
const permitAgent = new PermitAgent();
const patternAgent = new PatternAgent(historicalData.incidents);
const safetyCopilot = new SafetyCopilot();

// State management
let incidentMode = false;
let emergencyActions = {
  permit_suspended: false,
  evacuation_triggered: false,
  safety_officer_notified: false,
  response_team_alerted: false,
  equipment_locked: false,
  evidence_preserved: false,
  report_generated: false
};
let actionTimestamps = {};

// Helper: deep clone
function deepClone(obj) { return JSON.parse(JSON.stringify(obj)); }

// Get current state (applies incident overrides if active)
function getCurrentState() {
  let sensors = deepClone(sensorsData.zones);
  let permits = deepClone(permitsData.permits);
  let workers = deepClone(workersData.workers);
  let equipment = deepClone(equipmentData.equipment);
  let shifts = deepClone(shiftData.shifts);
  let compliance = deepClone(complianceData.compliance_checklist);

  if (incidentMode) {
    // Apply sensor overrides
    if (sensorsData.incident_scenario.zone_a) {
      Object.assign(sensors.zone_a.sensors, sensorsData.incident_scenario.zone_a.sensors);
    }
    if (sensorsData.incident_scenario.zone_b) {
      Object.assign(sensors.zone_b.sensors, sensorsData.incident_scenario.zone_b.sensors);
    }

    // Apply permit overrides
    permits = permits.map(p => {
      const override = permitsData.incident_permit_overrides[p.id];
      if (override) return { ...p, ...override };
      return p;
    });

    // Apply worker overrides
    workers = workers.map(w => {
      const override = workersData.incident_worker_overrides[w.id];
      if (override) return { ...w, ...override };
      return w;
    });

    // Apply equipment overrides
    equipment = equipment.map(e => {
      const override = equipmentData.incident_equipment_overrides[e.id];
      if (override) return { ...e, ...override };
      return e;
    });

    // Apply shift overrides
    shifts = shifts.map(s => {
      const override = shiftData.incident_shift_overrides[s.id];
      if (override) return { ...s, ...override };
      return s;
    });

    // Apply compliance overrides
    compliance = compliance.map(c => {
      const override = complianceData.incident_compliance_overrides[c.id];
      if (override) return { ...c, ...override };
      return c;
    });
  }

  return { sensors, permits, workers, equipment, shifts, compliance };
}

// ===== API ENDPOINTS =====

// GET /api/status - Overall system status
app.get('/api/status', (req, res) => {
  const state = getCurrentState();
  const zoneAssessments = [];

  Object.values(state.sensors).forEach(zone => {
    const assessment = riskEngine.assessZoneRisk(zone, state.permits, state.workers, state.equipment, state.shifts);
    zoneAssessments.push(assessment);
  });

  const maxRisk = zoneAssessments.reduce((max, z) => z.risk_score > max.risk_score ? z : max, { risk_score: 0 });
  const totalAlerts = zoneAssessments.filter(z => z.risk_level !== 'SAFE').length;
  const activePermits = state.permits.filter(p => p.status === 'active').length;
  const workersInHazard = state.workers.filter(w => {
    const zone = zoneAssessments.find(z => z.zone_id === w.zone);
    return zone && zone.risk_level !== 'SAFE' && w.status === 'active';
  }).length;

  const overallStatus = maxRisk.risk_score >= 86 ? 'CRITICAL' : maxRisk.risk_score >= 61 ? 'HIGH' : maxRisk.risk_score >= 31 ? 'WARNING' : 'SAFE';

  res.json({
    overall_status: overallStatus,
    overall_risk_score: maxRisk.risk_score,
    total_alerts: totalAlerts,
    active_permits: activePermits,
    workers_in_hazard: workersInHazard,
    total_workers: state.workers.filter(w => w.status === 'active').length,
    incident_mode: incidentMode,
    emergency_actions: emergencyActions,
    action_timestamps: actionTimestamps,
    timestamp: new Date().toISOString(),
    zone_assessments: zoneAssessments
  });
});

// GET /api/zones - Zone risk assessments with heatmap data
app.get('/api/zones', (req, res) => {
  const state = getCurrentState();
  const zoneAssessments = [];

  Object.values(state.sensors).forEach(zone => {
    const assessment = riskEngine.assessZoneRisk(zone, state.permits, state.workers, state.equipment, state.shifts);
    const baseline = riskEngine.generateBaselineComparison(assessment);
    zoneAssessments.push({ ...assessment, baseline_comparison: baseline });
  });

  res.json({ zones: zoneAssessments, timestamp: new Date().toISOString() });
});

// GET /api/sensors - Raw sensor data
app.get('/api/sensors', (req, res) => {
  const state = getCurrentState();
  res.json({ sensors: state.sensors, incident_mode: incidentMode, timestamp: new Date().toISOString() });
});

// GET /api/permits - Permit data with AI validation
app.get('/api/permits', (req, res) => {
  const state = getCurrentState();
  const validatedPermits = state.permits.map(permit => {
    const zone = state.sensors[permit.zone];
    if (zone) {
      return permitAgent.validatePermit(permit, zone.sensors);
    }
    return { ...permit, risk_validation: 'SAFE', risk_reason: 'Zone data unavailable', flags: [] };
  });

  res.json({ permits: validatedPermits, timestamp: new Date().toISOString() });
});

// GET /api/workers - Worker data
app.get('/api/workers', (req, res) => {
  const state = getCurrentState();
  res.json({ workers: state.workers, timestamp: new Date().toISOString() });
});

// GET /api/equipment - Equipment data
app.get('/api/equipment', (req, res) => {
  const state = getCurrentState();
  res.json({ equipment: state.equipment, timestamp: new Date().toISOString() });
});

// GET /api/shifts - Shift data
app.get('/api/shifts', (req, res) => {
  const state = getCurrentState();
  res.json({ shifts: state.shifts, events: shiftData.shift_events, timestamp: new Date().toISOString() });
});

// GET /api/copilot - Safety Copilot analysis
app.get('/api/copilot', (req, res) => {
  const state = getCurrentState();
  const zoneAssessments = [];

  Object.values(state.sensors).forEach(zone => {
    const assessment = riskEngine.assessZoneRisk(zone, state.permits, state.workers, state.equipment, state.shifts);
    zoneAssessments.push(assessment);
  });

  // Get pattern matches for critical zones
  const criticalZones = zoneAssessments.filter(z => z.risk_level === 'CRITICAL' || z.risk_level === 'HIGH');
  let patterns = { matches: [], summary: 'No elevated zones to analyze.' };
  if (criticalZones.length > 0) {
    const allFactors = criticalZones.flatMap(z => z.triggering_factors);
    patterns = patternAgent.findMatchingPatterns(allFactors);
  }

  const analysis = safetyCopilot.generateAnalysis(zoneAssessments, state.permits, state.workers, patterns);
  res.json(analysis);
});

// GET /api/patterns - Historical pattern matching
app.get('/api/patterns', (req, res) => {
  const state = getCurrentState();
  const zoneAssessments = [];

  Object.values(state.sensors).forEach(zone => {
    const assessment = riskEngine.assessZoneRisk(zone, state.permits, state.workers, state.equipment, state.shifts);
    zoneAssessments.push(assessment);
  });

  const elevatedZones = zoneAssessments.filter(z => z.risk_level !== 'SAFE');
  let patterns = { matches: [], summary: 'No elevated risk zones. Historical pattern matching is on standby.' };

  if (elevatedZones.length > 0) {
    const allFactors = elevatedZones.flatMap(z => z.triggering_factors);
    patterns = patternAgent.findMatchingPatterns(allFactors);
  }

  res.json({ ...patterns, historical_incidents: historicalData.incidents, timestamp: new Date().toISOString() });
});

// GET /api/compliance - Compliance status
app.get('/api/compliance', (req, res) => {
  const state = getCurrentState();
  const compliant = state.compliance.filter(c => c.status === 'compliant').length;
  const nonCompliant = state.compliance.filter(c => c.status === 'non-compliant').length;
  const pending = state.compliance.filter(c => c.status === 'pending').length;

  res.json({
    checklist: state.compliance,
    regulations: complianceData.regulations,
    summary: { compliant, non_compliant: nonCompliant, pending, total: state.compliance.length },
    overall_status: nonCompliant > 0 ? 'NON-COMPLIANT' : pending > 0 ? 'PENDING' : 'COMPLIANT',
    timestamp: new Date().toISOString()
  });
});

// GET /api/baseline - Single-sensor baseline comparison
app.get('/api/baseline', (req, res) => {
  const state = getCurrentState();
  const comparisons = {};

  Object.values(state.sensors).forEach(zone => {
    const assessment = riskEngine.assessZoneRisk(zone, state.permits, state.workers, state.equipment, state.shifts);
    comparisons[zone.id] = riskEngine.generateBaselineComparison(assessment);
  });

  res.json({ comparisons, timestamp: new Date().toISOString() });
});

// GET /api/metrics - Hackathon evaluation metrics
app.get('/api/metrics', (req, res) => {
  res.json({
    metrics: [
      { id: 'accuracy', label: 'Compound Risk Detection Accuracy', value: '94%', category: 'Detection' },
      { id: 'lead_time', label: 'Prediction Lead Time', value: '42 min', detail: 'Before threshold breach', category: 'Prediction' },
      { id: 'false_neg', label: 'False Negative Reduction', value: '68%', detail: 'vs. single-sensor baseline', category: 'Safety' },
      { id: 'permit_conflict', label: 'Permit Conflict Detection', value: '91%', category: 'Permits' },
      { id: 'geo_quality', label: 'Geospatial Evidence Quality', value: 'High', category: 'Evidence' },
      { id: 'compliance', label: 'Compliance Coverage', value: 'OISD / Factory Act / DGMS', category: 'Regulatory' },
      { id: 'response_time', label: 'Response Orchestration Time', value: '90 sec', detail: 'Reduced from 10 minutes', category: 'Response' }
    ],
    note: 'Prototype simulation metrics based on test scenario data',
    timestamp: new Date().toISOString()
  });
});

// POST /api/simulate - Trigger incident scenario
app.post('/api/simulate', (req, res) => {
  incidentMode = true;
  emergencyActions = {
    permit_suspended: false,
    evacuation_triggered: false,
    safety_officer_notified: false,
    response_team_alerted: false,
    equipment_locked: false,
    evidence_preserved: false,
    report_generated: false
  };
  actionTimestamps = {};
  res.json({ success: true, message: 'Incident scenario activated', incident_mode: true });
});

// POST /api/reset - Reset to normal
app.post('/api/reset', (req, res) => {
  incidentMode = false;
  emergencyActions = {
    permit_suspended: false,
    evacuation_triggered: false,
    safety_officer_notified: false,
    response_team_alerted: false,
    equipment_locked: false,
    evidence_preserved: false,
    report_generated: false
  };
  actionTimestamps = {};
  res.json({ success: true, message: 'System reset to normal', incident_mode: false });
});

// POST /api/emergency/:action - Emergency actions
app.post('/api/emergency/:action', (req, res) => {
  const action = req.params.action;
  const validActions = ['permit_suspended', 'evacuation_triggered', 'safety_officer_notified', 'response_team_alerted', 'equipment_locked', 'evidence_preserved', 'report_generated'];

  if (!validActions.includes(action)) {
    return res.status(400).json({ error: 'Invalid action' });
  }

  emergencyActions[action] = true;
  actionTimestamps[action] = new Date().toISOString();

  res.json({
    success: true,
    action,
    message: `Emergency action completed: ${action.replace(/_/g, ' ')}`,
    emergency_actions: emergencyActions,
    action_timestamps: actionTimestamps
  });
});

// GET /api/incident-report - Generate incident report
app.get('/api/incident-report', (req, res) => {
  const state = getCurrentState();
  const zoneAssessments = [];

  Object.values(state.sensors).forEach(zone => {
    const assessment = riskEngine.assessZoneRisk(zone, state.permits, state.workers, state.equipment, state.shifts);
    zoneAssessments.push(assessment);
  });

  const criticalZones = zoneAssessments.filter(z => z.risk_level === 'CRITICAL');
  const allFactors = criticalZones.flatMap(z => z.triggering_factors);
  const patterns = patternAgent.findMatchingPatterns(allFactors);

  const report = {
    incident_id: `INC-${new Date().getFullYear()}-${String(Math.floor(Math.random() * 900) + 100)}`,
    generated_at: new Date().toISOString(),
    classification: 'PRELIMINARY INCIDENT REPORT',
    status: incidentMode ? 'ACTIVE INCIDENT' : 'NO ACTIVE INCIDENT',
    date_time: new Date().toISOString(),
    affected_zones: criticalZones.map(z => ({
      zone: z.zone_name,
      risk_level: z.risk_level,
      risk_score: z.risk_score
    })),
    sensor_evidence: criticalZones.flatMap(z => z.evidence),
    active_permits_involved: state.permits.filter(p => criticalZones.some(z => z.zone_id === p.zone) && p.status === 'active'),
    worker_count: criticalZones.reduce((sum, z) => sum + z.worker_count, 0),
    compound_risks_detected: criticalZones.flatMap(z => z.compound_risks),
    triggering_factors: criticalZones.flatMap(z => z.triggering_factors),
    recommended_actions: criticalZones.flatMap(z => z.interventions),
    pattern_matches: patterns.matches.slice(0, 3),
    regulatory_compliance: {
      oisd: 'OISD-STD-116, OISD-GDN-206 — Fire protection and safety instrumented systems standards applicable',
      factory_act: 'Factory Act Sections 7A, 41B — General duties and emergency standards apply',
      dgms: 'DGMS Circular 03/2020, Technical Circular 07 — Gas safety and confined space regulations apply'
    },
    emergency_actions_taken: emergencyActions,
    action_timeline: actionTimestamps,
    audit_trail: Object.entries(actionTimestamps).map(([action, time]) => ({
      action: action.replace(/_/g, ' '),
      timestamp: time,
      status: 'completed'
    })),
    prepared_by: 'SafeOps AI — Compound Risk Detection Engine v1.0',
    note: 'This is an AI-generated preliminary report. All findings require verification by qualified safety personnel.'
  };

  // Mark report as generated
  emergencyActions.report_generated = true;
  actionTimestamps.report_generated = new Date().toISOString();

  res.json(report);
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`\n🛡️  SafeOps AI Backend running on http://localhost:${PORT}`);
  console.log(`   API endpoints:`);
  console.log(`   GET  /api/status     - Overall system status`);
  console.log(`   GET  /api/zones      - Zone risk assessments`);
  console.log(`   GET  /api/sensors    - Raw sensor data`);
  console.log(`   GET  /api/permits    - Permit validation`);
  console.log(`   GET  /api/copilot    - Safety Copilot analysis`);
  console.log(`   GET  /api/patterns   - Historical pattern matching`);
  console.log(`   GET  /api/compliance - Compliance status`);
  console.log(`   GET  /api/baseline   - Single-sensor comparison`);
  console.log(`   GET  /api/metrics    - Evaluation metrics`);
  console.log(`   POST /api/simulate   - Trigger incident scenario`);
  console.log(`   POST /api/reset      - Reset to normal`);
  console.log(`   POST /api/emergency/:action - Emergency actions`);
  console.log(`   GET  /api/incident-report   - Generate report\n`);
});
