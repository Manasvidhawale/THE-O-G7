// Pattern Intelligence Agent (RAG Simulation)
// Matches current alerts against historical incident patterns

class PatternAgent {
  constructor(historicalIncidents) {
    this.incidents = historicalIncidents;
  }

  findMatchingPatterns(currentFactors) {
    const matches = [];
    const currentTags = new Set();

    // Convert current factors to pattern tags
    currentFactors.forEach(factor => {
      const lower = factor.toLowerCase();
      if (lower.includes('co') || lower.includes('methane') || lower.includes('ch4') || lower.includes('h2s') || lower.includes('gas')) currentTags.add('gas_leak');
      if (lower.includes('hot work')) { currentTags.add('hot_work'); currentTags.add('fire'); currentTags.add('permit'); }
      if (lower.includes('ventilation')) currentTags.add('ventilation');
      if (lower.includes('pressure')) currentTags.add('pressure');
      if (lower.includes('maintenance')) currentTags.add('maintenance');
      if (lower.includes('confined')) currentTags.add('confined_space');
      if (lower.includes('shift')) currentTags.add('shift_handover');
      if (lower.includes('vibration')) currentTags.add('vibration');
      if (lower.includes('alarm')) currentTags.add('alarm');
      if (lower.includes('equipment')) currentTags.add('equipment_failure');
      if (lower.includes('oxygen')) currentTags.add('oxygen');
    });

    this.incidents.forEach(incident => {
      const matchingTags = incident.pattern_tags.filter(tag => currentTags.has(tag));
      const similarity = matchingTags.length / Math.max(incident.pattern_tags.length, 1);

      if (similarity >= 0.4) {
        matches.push({
          incident_id: incident.id,
          incident_type: incident.type,
          date: incident.date,
          severity: incident.severity,
          zone: incident.zone,
          similarity_score: Math.round(similarity * 100),
          matching_factors: matchingTags,
          description: incident.description,
          root_cause: incident.root_cause,
          corrective_actions: incident.corrective_actions,
          near_miss: incident.near_miss,
          recommendation: this.generateRecommendation(incident, matchingTags)
        });
      }
    });

    // Sort by similarity score
    matches.sort((a, b) => b.similarity_score - a.similarity_score);

    return {
      matches,
      summary: matches.length > 0
        ? `Similar incident pattern found: ${matches[0].incident_type} has appeared in ${matches.length} past ${matches.some(m => m.near_miss) ? 'near-miss' : 'incident'} reports. Recommended preventive action: ${matches[0].corrective_actions[0].toLowerCase()}.`
        : 'No matching historical patterns found. This may be a novel risk combination requiring immediate expert assessment.'
    };
  }

  generateRecommendation(incident, matchingTags) {
    const recs = [];
    if (matchingTags.includes('gas_leak') && matchingTags.includes('hot_work')) {
      recs.push('Suspend hot work permit and increase ventilation before any restart');
    }
    if (matchingTags.includes('ventilation')) {
      recs.push('Verify ventilation system status and restore to full capacity');
    }
    if (matchingTags.includes('pressure')) {
      recs.push('Inspect pressure relief systems and monitor trend data');
    }
    if (matchingTags.includes('maintenance')) {
      recs.push('Ensure proper isolation procedures before maintenance activities');
    }
    if (matchingTags.includes('confined_space')) {
      recs.push('Conduct fresh atmospheric testing before any confined space entry');
    }
    if (recs.length === 0) {
      recs.push('Review incident corrective actions and apply to current situation');
    }
    return recs.join('. ') + '.';
  }
}

module.exports = PatternAgent;
