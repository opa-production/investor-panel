/*
 * Aip data store. Starts empty; every page shows an empty state until the
 * backend fills these collections (see docs/API.md and Aip.load in app.js).
 * Only fixed portal configuration lives here: pipeline stages and the
 * Ardena-to-Aip role mapping.
 */
window.Aip = window.Aip || {}
window.Aip.D = {
  today: new Date().toISOString().slice(0, 10),

  company: {
    name: 'Ardena Platforms Africa Ltd',
    lastPricePerShare: null,
    cash: null,
    monthlyBurn: null,
    nextUpdate: null,
  },

  portalUrl: 'https://aip.ardena.co.ke',

  /* Monthly history behind the charts: month labels plus one array per metric key. */
  months: [],
  metricSeries: { bookings: [], active: [], listed: [], gbv: [], revenue: [], partners: [], markets: [] },
  /* Spending from the current round account by month: [{ m, amount }] */
  roundSpend: [],

  adminNotifications: [],
  notifications: [],

  rounds: [],
  investors: [],
  currentInvestorId: null,
  capTable: [],
  metrics: [],
  budget: { round: null, total: 0, categories: [] },
  transactions: [],
  cashSeries: [],
  financials: [],
  updates: [],
  documents: [],
  meetings: [],
  resolutions: [],
  threads: [],
  enquiries: [],
  filings: [],
  kycChecks: [],
  admins: [],
  audit: [],

  stages: ['New', 'Contacted', 'Due diligence', 'Documents sent', 'Funds received', 'Declined'],

  /* How Ardena admin roles map to Aip access; see docs/BACKEND.md. */
  roles: [
    { role: 'Owner', from: 'super_admin, general_admin', can: 'Everything, including access overrides, cap table changes and publishing.' },
    { role: 'Investor relations', from: 'manager', can: 'Pipeline, investors, updates, messages, meetings and votes. Cannot change the cap table.' },
    { role: 'Finance', from: 'finance', can: 'Funds, transactions, financials, metrics and documents. Publishing needs Owner approval.' },
    { role: 'Viewer', from: 'Override only', can: 'Read-only access to everything except KYC files.' },
    { role: 'No access', from: 'customer_service', can: 'Cannot sign in to Aip unless an Owner grants a role.' },
  ],
}
