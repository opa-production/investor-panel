/*
 * Aip data store. Every value here is filled from opabackend by Aip.load
 * (js/core/load.js) when a page opens. Money is converted from KES cents to
 * shillings and percentages to fractions on the way in, so pages work in KSh.
 * Until a page's data arrives its panels show the loader, then an empty state
 * if there is nothing to show.
 */
window.Aip = window.Aip || {}
window.Aip.D = {
  today: new Date().toISOString().slice(0, 10),

  /* Signed-in user (/aip/me), sidebar counts and the bell. */
  me: null,
  nav: {},
  notifications: { items: [], unread: 0 },
  settings: null,

  /* Investor */
  overview: null,
  holding: null,
  ownership: [],
  documents: [],
  updates: [],
  update: null,
  metrics: { months: [], series: {} },
  funds: null,
  payments: [],
  financials: [],
  charts: { revenueSpend: null, cash: null, bookings: null },
  meetings: [],
  resolutions: [],
  threads: [],
  thread: null,
  profile: null,

  /* Admin */
  dashboard: null,
  enquiries: [],
  investors: [],
  investorCharts: { by_type: [], by_round: [] },
  changeRequests: [],
  rounds: [],
  capTable: { total_issued: 0, fully_diluted: 0, rows: [] },
  kyc: [],
  filings: [],
  adminMetrics: { months: [], series: {}, month_status: [] },
  transactions: [],
  statements: [],
  cash: [],
  runway: {},
  team: [],
  audit: [],
  auditTotal: 0,

  /* Fixed vocabularies shared with opabackend. */
  stages: ['new', 'contacted', 'due_diligence', 'documents_sent', 'funds_received', 'declined'],
  investorTypes: ['individual', 'angel', 'company', 'fund'],
  metricKeys: [
    ['bookings', 'Completed bookings', 'Trips completed and paid in the month.'],
    ['active_vehicles', 'Active vehicles', 'Vehicles with at least one available day in the month.'],
    ['listed_vehicles', 'Vehicles listed', 'All approved listings, active or not.'],
    ['gbv', 'Gross booking value', 'Total paid by renters through the platform. Most of this belongs to hosts; it is not company revenue.', true],
    ['revenue', 'Company revenue', 'Ardena service fees and other income recognised in the month.', true],
    ['partners', 'Vehicle partners', 'Active hosts plus business accounts.'],
    ['markets', 'Markets served', 'Cities with at least one completed booking in the month.'],
  ],
  register: { company: {}, shareholders: [], summary: {} },
  roles: [
    { role: 'owner', from: 'super_admin, general_admin', can: 'Everything, including access overrides, cap table changes and publishing.' },
    { role: 'investor_relations', from: 'manager', can: 'Pipeline, investors, updates, messages, meetings and votes. Cannot change the cap table.' },
    { role: 'finance', from: 'finance', can: 'Funds, transactions, financials, metrics and documents. Publishing needs Owner approval.' },
    { role: 'viewer', from: 'Override only', can: 'Read-only access to everything except KYC files.' },
    { role: 'none', from: 'customer_service', can: 'Cannot sign in to Aip unless an Owner grants a role.' },
  ],
}
