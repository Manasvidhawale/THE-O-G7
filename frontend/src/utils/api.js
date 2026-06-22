const API = '/api';

export const api = {
  getStatus:    () => fetch(`${API}/status`).then(r => r.json()),
  getZones:     () => fetch(`${API}/zones`).then(r => r.json()),
  getSensors:   () => fetch(`${API}/sensors`).then(r => r.json()),
  getPermits:   () => fetch(`${API}/permits`).then(r => r.json()),
  getCopilot:   () => fetch(`${API}/copilot`).then(r => r.json()),
  getPatterns:  () => fetch(`${API}/patterns`).then(r => r.json()),
  getCompliance:() => fetch(`${API}/compliance`).then(r => r.json()),
  getBaseline:  () => fetch(`${API}/baseline`).then(r => r.json()),
  getMetrics:   () => fetch(`${API}/metrics`).then(r => r.json()),
  simulate:     () => fetch(`${API}/simulate`, { method: 'POST' }).then(r => r.json()),
  reset:        () => fetch(`${API}/reset`, { method: 'POST' }).then(r => r.json()),
  emergencyAction: (action) => fetch(`${API}/emergency/${action}`, { method: 'POST' }).then(r => r.json()),
  getIncidentReport: () => fetch(`${API}/incident-report`).then(r => r.json()),
};
