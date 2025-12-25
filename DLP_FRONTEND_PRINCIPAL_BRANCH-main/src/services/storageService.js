/**
 * Service localStorage pour les données DLP
 * Permet de stocker les modifications côté client et les envoyer au backend si nécessaire
 */

const STORAGE_KEYS = {
  INCIDENTS: 'dlp_incidents',
  ENDPOINTS: 'dlp_endpoints',
  ALERTS: 'dlp_alerts',
  LAST_SYNC: 'dlp_last_sync'
};

// Obtenir les incidents du localStorage avec fallback au backend
export const getIncidentsFromStorage = () => {
  const stored = localStorage.getItem(STORAGE_KEYS.INCIDENTS);
  return stored ? JSON.parse(stored) : null;
};

// Sauvegarder les incidents dans localStorage
export const saveIncidentsToStorage = (incidents) => {
  localStorage.setItem(STORAGE_KEYS.INCIDENTS, JSON.stringify(incidents));
  localStorage.setItem(STORAGE_KEYS.LAST_SYNC, new Date().toISOString());
};

// Ajouter un nouvel incident en localStorage
export const addIncidentToStorage = (incident) => {
  const stored = getIncidentsFromStorage() || { items: [], total: 0 };
  stored.items.unshift(incident);
  stored.total = (stored.total || 0) + 1;
  saveIncidentsToStorage(stored);
  return incident;
};

// Obtenir les endpoints du localStorage
export const getEndpointsFromStorage = () => {
  const stored = localStorage.getItem(STORAGE_KEYS.ENDPOINTS);
  return stored ? JSON.parse(stored) : null;
};

// Sauvegarder les endpoints dans localStorage
export const saveEndpointsToStorage = (endpoints) => {
  localStorage.setItem(STORAGE_KEYS.ENDPOINTS, JSON.stringify(endpoints));
};

// Ajouter un nouvel endpoint
export const addEndpointToStorage = (endpoint) => {
  const stored = getEndpointsFromStorage() || [];
  stored.unshift(endpoint);
  saveEndpointsToStorage(stored);
  return endpoint;
};

// Obtenir les alertes du localStorage
export const getAlertsFromStorage = () => {
  const stored = localStorage.getItem(STORAGE_KEYS.ALERTS);
  return stored ? JSON.parse(stored) : null;
};

// Sauvegarder les alertes dans localStorage
export const saveAlertsToStorage = (alerts) => {
  localStorage.setItem(STORAGE_KEYS.ALERTS, JSON.stringify(alerts));
};

// Ajouter une nouvelle alerte
export const addAlertToStorage = (alert) => {
  const stored = getAlertsFromStorage() || [];
  stored.unshift(alert);
  saveAlertsToStorage(stored);
  return alert;
};

// Créer un incident simulé pour les tests
export const createTestIncident = (category = 'FILE') => {
  const severity = ['low', 'medium', 'high', 'critical'][Math.floor(Math.random() * 4)];
  const actions = ['blocked', 'alerted', 'quarantined'];
  const action = actions[Math.floor(Math.random() * actions.length)];
  const types = ['PII', 'PCI_DSS', 'HIPAA', 'Confidential'];
  const type = types[Math.floor(Math.random() * types.length)];
  
  return {
    id: Math.floor(Math.random() * 10000),
    timestamp: new Date().toISOString(),
    agentId: 'agent-' + Math.floor(Math.random() * 1000),
    hostname: ['PC-SALES-001', 'PC-TECH-002', 'PC-HR-003'][Math.floor(Math.random() * 3)],
    type,
    category,
    severity,
    action,
    description: `${category} incident detected with ${severity} severity`
  };
};

// Créer une alerte simulée pour les tests
export const createTestAlert = () => {
  const severities = ['low', 'medium', 'high'];
  const sources = ['agent-001', 'agent-002', 'agent-003'];
  const summaries = [
    'Possible data exfiltration detected',
    'Unauthorized file access attempt',
    'Clipboard activity detected',
    'Email with sensitive data blocked'
  ];
  
  return {
    id: Math.floor(Math.random() * 10000),
    time: new Date().toISOString(),
    source: sources[Math.floor(Math.random() * sources.length)],
    summary: summaries[Math.floor(Math.random() * summaries.length)],
    severity: severities[Math.floor(Math.random() * severities.length)]
  };
};

// Créer un endpoint simulé pour les tests
export const createTestEndpoint = () => {
  const statuses = ['Healthy', 'Risk detected', 'Maintenance'];
  
  return {
    hostname: 'PC-' + Math.floor(Math.random() * 10000),
    agentId: 'agent-' + Math.floor(Math.random() * 1000),
    owner: 'User ' + Math.floor(Math.random() * 100),
    location: ['Paris', 'Lyon', 'Marseille', 'Toulouse'][Math.floor(Math.random() * 4)],
    status: statuses[Math.floor(Math.random() * statuses.length)],
    lastSeen: new Date().toISOString()
  };
};
