export const kpis = [
  { title: 'Policy Violations (24h)', value: 42, delta: '+12%', tone: 'red' },
  { title: 'Sensitive Transfers Blocked', value: 19, delta: '+4%', tone: 'amber' },
  { title: 'Compliance Score', value: '92%', delta: '+2 pts', tone: 'green' },
  { title: 'Mean Response Time', value: '3m 18s', delta: '-35s', tone: 'green' }
];

export const incidentSeries = [
  { hour: '00h', incidents: 2, blocked: 1 },
  { hour: '04h', incidents: 3, blocked: 2 },
  { hour: '08h', incidents: 9, blocked: 6 },
  { hour: '12h', incidents: 7, blocked: 3 },
  { hour: '16h', incidents: 11, blocked: 5 },
  { hour: '20h', incidents: 8, blocked: 4 }
];

export const complianceBreakdown = [
  { name: 'PII', value: 32 },
  { name: 'PCI DSS', value: 14 },
  { name: 'HIPAA', value: 9 },
  { name: 'GDPR', value: 18 }
];

export const endpointList = [
  {
    hostname: 'SRV-PAR-FIN-01',
    owner: 'Finance team',
    location: 'Paris',
    status: 'Healthy',
    lastSeen: '2 min ago',
    protections: ['Clipboard', 'USB', 'Proxy']
  },
  {
    hostname: 'LAPTOP-BR-332',
    owner: 'Lucas Almeida',
    location: 'São Paulo',
    status: 'Risk detected',
    lastSeen: '45 sec ago',
    protections: ['Clipboard', 'Screenshots']
  },
  {
    hostname: 'SRV-DATA-MTL',
    owner: 'Data Platform',
    location: 'Montreal',
    status: 'Maintenance',
    lastSeen: '12 min ago',
    protections: ['USB', 'Filesystem']
  }
];

