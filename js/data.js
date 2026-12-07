/*
 * SAMPLE DATA ONLY. Every name, figure and document below is invented to show
 * how the portal would look. Nothing here describes real investors, real
 * holdings or real company performance.
 */
window.Aip = window.Aip || {}
window.Aip.D = {
  today: '2027-07-15',

  company: {
    name: 'Ardena Platforms Africa Ltd',
    sharesIssued: 1250000,
    esopReserved: 100000,
    lastPricePerShare: 40,
    cash: 4860000,
    monthlyBurn: 610000,
    nextUpdate: '2027-08-05',
    reportingCadence: 'Monthly update, quarterly financials, annual audited accounts',
  },

  portalUrl: 'https://aip.ardena.co.ke',

  /* Monthly history behind the charts, January to June 2027. The last two values match metrics[].prev and .value. */
  months: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun'],
  metricSeries: {
    bookings: [212, 248, 281, 318, 356, 412],
    active: [120, 131, 146, 160, 171, 188],
    listed: [176, 190, 205, 221, 240, 264],
    gbv: [3800000, 4450000, 5100000, 5600000, 6380000, 7420000],
    revenue: [380000, 455000, 560000, 640000, 812000, 960000],
    partners: [88, 95, 104, 113, 122, 131],
    markets: [2, 2, 3, 3, 4, 4],
  },
  /* Spending from the Round 1 account by month. Totals the budget actuals. */
  roundSpend: [{ m: 'Apr', amount: 912000 }, { m: 'May', amount: 1003000 }, { m: 'Jun', amount: 1096000 }],

  adminNotifications: [
    { date: '2027-07-14', text: 'New enquiry from Faith Achieng (Individual investor).' },
    { date: '2027-07-12', text: 'New enquiry from Coastline Logistics Ltd (Strategic investor).' },
    { date: '2027-07-11', text: 'Peter Mwangi: proof of address still missing.' },
  ],

  rounds: [
    { id: 'r1', name: 'Early Partners Round 1', instrument: 'Ordinary shares', opened: '2027-01-10', closed: '2027-03-31', target: 6000000, raised: 5200000, price: 40, preMoney: 44800000, status: 'Closed', investors: 6 },
    { id: 'r2', name: 'Convertible Notes 2027', instrument: 'Convertible note', opened: '2027-06-01', closed: null, target: 5000000, raised: 1500000, price: null, discount: '20%', cap: 'KSh 90,000,000', status: 'Open', investors: 2 },
  ],

  investors: [
    { id: 'i1', name: 'Amina Wanjiru', type: 'Individual investor', org: '', country: 'Kenya', email: 'amina.w@example.com', phone: '+254 700 000 101', kyc: 'Verified', access: 'Active', lastLogin: '2027-07-14', holdings: [{ round: 'r1', shares: 25000, amount: 1000000, date: '2027-03-12' }], agreements: 'Signed', certificate: 'Issued' },
    { id: 'i2', name: 'Baraka Otieno', type: 'Angel investor', org: '', country: 'Kenya', email: 'baraka.o@example.com', phone: '+254 700 000 102', kyc: 'Verified', access: 'Active', lastLogin: '2027-07-09', holdings: [{ round: 'r1', shares: 37500, amount: 1500000, date: '2027-02-28' }], agreements: 'Signed', certificate: 'Issued' },
    { id: 'i3', name: 'Rift Mobility Holdings Ltd', type: 'Strategic investor', org: 'Rift Mobility Holdings Ltd', country: 'Kenya', email: 'finance@riftmobility.example', phone: '+254 700 000 103', kyc: 'Verified', access: 'Active', lastLogin: '2027-07-02', holdings: [{ round: 'r1', shares: 30000, amount: 1200000, date: '2027-03-20' }], agreements: 'Signed', certificate: 'Issued' },
    { id: 'i4', name: 'Grace Njeri', type: 'Individual investor', org: '', country: 'Kenya', email: 'grace.n@example.com', phone: '+254 700 000 104', kyc: 'Verified', access: 'Active', lastLogin: '2027-06-21', holdings: [{ round: 'r1', shares: 10000, amount: 400000, date: '2027-03-25' }], agreements: 'Signed', certificate: 'Issued' },
    { id: 'i5', name: 'Daniel Kiprop', type: 'Individual investor', org: '', country: 'United Kingdom', email: 'd.kiprop@example.com', phone: '+44 7700 900104', kyc: 'Verified', access: 'Active', lastLogin: '2027-07-11', holdings: [{ round: 'r1', shares: 12500, amount: 500000, date: '2027-03-29' }], agreements: 'Signed', certificate: 'Issued' },
    { id: 'i6', name: 'Savannah Angels Syndicate', type: 'Angel investor', org: 'Savannah Angels', country: 'Kenya', email: 'deals@savannahangels.example', phone: '+254 700 000 106', kyc: 'Verified', access: 'Active', lastLogin: '2027-07-13', holdings: [{ round: 'r1', shares: 15000, amount: 600000, date: '2027-03-31' }, { round: 'r2', shares: 0, amount: 1000000, date: '2027-06-18' }], agreements: 'Signed', certificate: 'Issued' },
    { id: 'i7', name: 'Peter Mwangi', type: 'Individual investor', org: '', country: 'Kenya', email: 'p.mwangi@example.com', phone: '+254 700 000 107', kyc: 'Pending', access: 'Invited', lastLogin: null, holdings: [{ round: 'r2', shares: 0, amount: 500000, date: '2027-07-04' }], agreements: 'Sent for signature', certificate: 'Not applicable' },
  ],
  currentInvestorId: 'i1',

  capTable: [
    { holder: 'Founders and team', klass: 'Ordinary', shares: 1000000 },
    { holder: 'Employee share option pool (reserved)', klass: 'Options', shares: 100000 },
    { holder: 'Early Partners Round 1 investors', klass: 'Ordinary', shares: 130000 },
    { holder: 'Other early shareholders', klass: 'Ordinary', shares: 120000 },
  ],

  metrics: [
    { key: 'bookings', label: 'Completed bookings', definition: 'Trips completed and paid in the month. Excludes enquiries, requests and cancellations.', value: 412, prev: 356, unit: '', status: 'Verified', period: 'June 2027' },
    { key: 'active', label: 'Active vehicles', definition: 'Vehicles with at least one available day in the month. Not the same as total listings.', value: 188, prev: 171, unit: '', status: 'Verified', period: 'June 2027' },
    { key: 'listed', label: 'Vehicles listed', definition: 'All approved listings, active or not.', value: 264, prev: 240, unit: '', status: 'Verified', period: 'June 2027' },
    { key: 'gbv', label: 'Gross booking value', definition: 'Total paid by renters through the platform. Most of this belongs to hosts; it is not company revenue.', value: 7420000, prev: 6380000, unit: 'KSh', status: 'Verified', period: 'June 2027' },
    { key: 'revenue', label: 'Company revenue', definition: 'Ardena service fees and other income recognised in the month, after refunds.', value: 960000, prev: 812000, unit: 'KSh', status: 'Verified', period: 'June 2027' },
    { key: 'partners', label: 'Vehicle partners', definition: 'Individual hosts and fleet operators with at least one approved listing.', value: 131, prev: 122, unit: '', status: 'Draft', period: 'June 2027' },
    { key: 'markets', label: 'Markets served', definition: 'Cities with at least one completed booking in the month.', value: 4, prev: 4, unit: '', status: 'Verified', period: 'June 2027' },
  ],

  budget: {
    round: 'r1',
    total: 5200000,
    categories: [
      { name: 'Engineering and product', planned: 2080000, actual: 1214000, note: 'Two engineers, app releases, infrastructure' },
      { name: 'Host and fleet acquisition', planned: 1040000, actual: 588000, note: 'Onboarding, inspections, partner events' },
      { name: 'Marketing', planned: 780000, actual: 472000, note: 'Digital campaigns, content, referral credits' },
      { name: 'Operations and support', planned: 624000, actual: 401000, note: 'Customer support, verification costs' },
      { name: 'Legal and compliance', planned: 312000, actual: 336000, note: 'Share issue, ODPC, contracts' },
      { name: 'Reserve', planned: 364000, actual: 0, note: 'Held for contingencies, board approval to use' },
    ],
  },

  transactions: [
    { id: 't1', date: '2027-07-08', desc: 'Cloud hosting, June', category: 'Engineering and product', amount: 86400, receipt: true, approvedBy: 'Finance' },
    { id: 't2', date: '2027-07-05', desc: 'Identity verification fees, June', category: 'Operations and support', amount: 54200, receipt: true, approvedBy: 'Finance' },
    { id: 't3', date: '2027-07-03', desc: 'Host onboarding day, Nakuru', category: 'Host and fleet acquisition', amount: 72000, receipt: true, approvedBy: 'CEO' },
    { id: 't4', date: '2027-06-30', desc: 'Engineering salaries, June', category: 'Engineering and product', amount: 310000, receipt: true, approvedBy: 'Finance' },
    { id: 't5', date: '2027-06-28', desc: 'Advocate fees, convertible note documents', category: 'Legal and compliance', amount: 95000, receipt: true, approvedBy: 'CEO' },
    { id: 't6', date: '2027-06-24', desc: 'Search and social campaign, June', category: 'Marketing', amount: 118000, receipt: false, approvedBy: 'Finance' },
    { id: 't7', date: '2027-06-20', desc: 'Support team, June', category: 'Operations and support', amount: 96000, receipt: true, approvedBy: 'Finance' },
    { id: 't8', date: '2027-06-15', desc: 'Vehicle inspection partner', category: 'Host and fleet acquisition', amount: 44500, receipt: true, approvedBy: 'COO' },
    { id: 't9', date: '2027-06-11', desc: 'App store developer renewals', category: 'Engineering and product', amount: 15600, receipt: true, approvedBy: 'Finance' },
    { id: 't10', date: '2027-06-06', desc: 'Referral credits paid out', category: 'Marketing', amount: 38000, receipt: true, approvedBy: 'Finance' },
  ],

  cashSeries: [
    { m: 'Jan', cash: 2100000, burn: 420000, revenue: 380000 },
    { m: 'Feb', cash: 3050000, burn: 470000, revenue: 455000 },
    { m: 'Mar', cash: 6420000, burn: 520000, revenue: 560000 },
    { m: 'Apr', cash: 5980000, burn: 560000, revenue: 640000 },
    { m: 'May', cash: 5410000, burn: 585000, revenue: 812000 },
    { m: 'Jun', cash: 4860000, burn: 610000, revenue: 960000 },
  ],

  financials: [
    { period: 'Q2 2027', revenue: 2412000, gbv: 19900000, costs: 3170000, net: -758000, cashEnd: 4860000, status: 'Management accounts' },
    { period: 'Q1 2027', revenue: 1395000, gbv: 11800000, costs: 2210000, net: -815000, cashEnd: 6420000, status: 'Management accounts' },
    { period: 'FY 2026', revenue: 1980000, gbv: 16400000, costs: 3940000, net: -1960000, cashEnd: 2100000, status: 'Audited' },
  ],

  updates: [
    { id: 'u6', title: 'June 2027 update', period: 'June 2027', date: '2027-07-05', author: 'Deon Orina, CEO', status: 'Published', reads: 6, audience: 'All investors',
      summary: 'Completed bookings up 16% on May. Convertible note round opened. Spending on plan except legal, which ran over on note documents.',
      sections: [
        ['Highlights', '<ul><li>412 completed bookings, up from 356 in May.</li><li>Company revenue of KSh 960,000, up 18%.</li><li>Convertible Notes 2027 opened on 1 June; KSh 1.5m committed so far.</li></ul>'],
        ['Money', '<p>Cash at month end KSh 4.86m. Monthly spend KSh 610,000, giving about 8 months of runway at the current rate. Legal and compliance is 8% over plan because of the note documents; the board approved covering this from the reserve.</p>'],
        ['Product', '<p>Chauffeur hire now supports scheduled pickups. Host payouts moved to a daily schedule.</p>'],
        ['What went wrong', '<p>Two weekend outages of the booking service, 40 minutes in total. We added monitoring and a second region.</p>'],
        ['Asks', '<ul><li>Introductions to fleet operators in Kisumu and Eldoret.</li><li>Recommendations for a part-time finance controller.</li></ul>'],
      ] },
    { id: 'u5', title: 'May 2027 update', period: 'May 2027', date: '2027-06-06', author: 'Deon Orina, CEO', status: 'Published', reads: 6, audience: 'All investors',
      summary: 'Fourth city live. Host onboarding days doubled new listings. Q2 board meeting scheduled.', sections: [['Highlights', '<p>Eldoret went live with 14 vehicles. 356 completed bookings.</p>']] },
    { id: 'u4', title: 'Q1 2027 financials and April update', period: 'April 2027', date: '2027-05-08', author: 'Kelvin Mukaria, COO', status: 'Published', reads: 6, audience: 'All investors',
      summary: 'Q1 management accounts attached. Round 1 closed at KSh 5.2m. Share certificates issued.', sections: [['Highlights', '<p>Round 1 closed on 31 March. Return of allotment filed and certificates issued.</p>']] },
    { id: 'u7', title: 'July 2027 update', period: 'July 2027', date: '2027-08-05', author: 'Deon Orina, CEO', status: 'Draft', reads: 0, audience: 'All investors', summary: 'Draft in progress.', sections: [] },
  ],

  documents: [
    { id: 'd1', name: 'Share subscription agreement', category: 'Your documents', scope: 'i1', date: '2027-03-12', size: '412 KB', version: 'Signed' },
    { id: 'd2', name: 'Share certificate no. 014', category: 'Your documents', scope: 'i1', date: '2027-04-10', size: '96 KB', version: 'Original' },
    { id: 'd3', name: 'Shareholders agreement', category: 'Legal', scope: 'all', date: '2027-03-31', size: '688 KB', version: 'v1.2, executed' },
    { id: 'd4', name: 'Articles of association', category: 'Legal', scope: 'all', date: '2027-01-08', size: '520 KB', version: 'As amended' },
    { id: 'd5', name: 'Audited financial statements FY 2026', category: 'Financial statements', scope: 'all', date: '2027-04-30', size: '1.4 MB', version: 'Final' },
    { id: 'd6', name: 'Management accounts Q2 2027', category: 'Financial statements', scope: 'all', date: '2027-07-12', size: '310 KB', version: 'Unaudited' },
    { id: 'd7', name: 'Management accounts Q1 2027', category: 'Financial statements', scope: 'all', date: '2027-04-14', size: '298 KB', version: 'Unaudited' },
    { id: 'd8', name: 'Board resolution: allotment of shares', category: 'Board and shareholder', scope: 'all', date: '2027-03-31', size: '120 KB', version: 'Signed' },
    { id: 'd9', name: 'Minutes: Q2 board meeting', category: 'Board and shareholder', scope: 'all', date: '2027-06-20', size: '144 KB', version: 'Approved' },
    { id: 'd10', name: 'Budget 2027 and use of proceeds', category: 'Financial statements', scope: 'all', date: '2027-01-20', size: '220 KB', version: 'Board approved' },
    { id: 'd11', name: 'Convertible note term sheet', category: 'Legal', scope: 'all', date: '2027-05-28', size: '160 KB', version: 'Final' },
  ],

  meetings: [
    { id: 'm1', title: 'Annual General Meeting 2027', date: '2027-09-18', time: '10:00', place: 'Nakuru and online', type: 'General meeting', status: 'Scheduled', agenda: ['Receive FY 2026 audited financial statements', 'Re-appoint auditors', 'Directors report on 2027 progress', 'Questions from shareholders'] },
    { id: 'm2', title: 'Investor call: Q2 results', date: '2027-07-28', time: '17:30', place: 'Online', type: 'Investor call', status: 'Scheduled', agenda: ['Q2 numbers', 'Convertible note round', 'Questions'] },
    { id: 'm3', title: 'Investor call: Q1 results', date: '2027-04-24', time: '17:30', place: 'Online', type: 'Investor call', status: 'Held', agenda: ['Q1 numbers', 'Round 1 close'] },
  ],

  resolutions: [
    { id: 'v1', title: 'Increase the employee share option pool to 150,000 shares', kind: 'Written resolution (ordinary)', opened: '2027-07-10', deadline: '2027-07-31', status: 'Open', detail: 'The board proposes reserving 50,000 further shares for key hires in 2027 and 2028. Existing holdings would be diluted by about 3.4% if all options are granted and exercised.', tally: { for: 3, against: 0, abstain: 1, pending: 3 }, myVote: null },
    { id: 'v2', title: 'Approve the 2027 budget and use of proceeds', kind: 'Written resolution (ordinary)', opened: '2027-01-20', deadline: '2027-02-05', status: 'Passed', detail: 'Approval of the budget set out in the attached document.', tally: { for: 6, against: 0, abstain: 0, pending: 0 }, myVote: 'For' },
  ],

  threads: [
    { id: 'th1', subject: 'Question on the legal overspend', with: 'Investor relations', unread: 1, messages: [
      { me: true, from: 'You', date: '2027-07-06 09:12', text: 'Thanks for the June update. Could you share more detail on what the extra legal spend covered?' },
      { me: false, from: 'Kelvin Mukaria, COO', date: '2027-07-06 14:40', text: 'Of course. The overspend was on drafting and reviewing the convertible note documents, which took two extra review rounds. The invoice is in the transactions list, and the board approved covering it from the reserve on 30 June.' },
    ] },
    { id: 'th2', subject: 'Introduction to a fleet operator', with: 'Deon Orina, CEO', unread: 0, messages: [
      { me: true, from: 'You', date: '2027-06-08 18:02', text: 'I know a fleet owner in Kisumu with about 20 vehicles. Happy to introduce.' },
      { me: false, from: 'Deon Orina, CEO', date: '2027-06-09 08:15', text: 'That would be very helpful. Please share their contact and I will reach out this week.' },
    ] },
  ],

  notifications: [
    { date: '2027-07-12', text: 'Management accounts Q2 2027 added to Documents.' },
    { date: '2027-07-10', text: 'New resolution open for your vote. Deadline 31 July.' },
    { date: '2027-07-05', text: 'June 2027 update published.' },
  ],

  enquiries: [
    { id: 'e1', name: 'Faith Achieng', category: 'Individual investor', country: 'Kenya', range: 'KSh 250,000 to 500,000', interest: 'Potential equity investment', date: '2027-07-14', stage: 'New', owner: 'Unassigned', note: 'Read about us via a partner event.' },
    { id: 'e2', name: 'Coastline Logistics Ltd', category: 'Strategic investor', country: 'Kenya', range: 'Above KSh 1,000,000', interest: 'Strategic partnership', date: '2027-07-12', stage: 'New', owner: 'Unassigned', note: 'Fleet of 60 vans in Mombasa.' },
    { id: 'e3', name: 'Samuel Ochieng', category: 'Angel investor', country: 'Kenya', range: 'KSh 500,000 to 1,000,000', interest: 'Convertible investment', date: '2027-07-08', stage: 'Contacted', owner: 'Deon Orina', note: 'Call booked 18 July.' },
    { id: 'e4', name: 'Nairobi Growth Partners', category: 'Institutional investor', country: 'Kenya', range: 'Prefer not to disclose', interest: 'Exploring available opportunities', date: '2027-07-01', stage: 'Contacted', owner: 'Deon Orina', note: 'Requested deck under NDA.' },
    { id: 'e5', name: 'Peter Mwangi', category: 'Individual investor', country: 'Kenya', range: 'KSh 250,000 to 500,000', interest: 'Convertible investment', date: '2027-06-20', stage: 'Due diligence', owner: 'Kelvin Mukaria', note: 'KYC documents pending: proof of address.' },
    { id: 'e6', name: 'Lucy Kamau', category: 'Individual investor', country: 'Kenya', range: 'Below KSh 100,000', interest: 'Potential equity investment', date: '2027-06-18', stage: 'Declined', owner: 'Kelvin Mukaria', note: 'Below minimum ticket for current round. Added to updates list.' },
    { id: 'e7', name: 'Savannah Angels Syndicate', category: 'Angel investor', country: 'Kenya', range: 'Above KSh 1,000,000', interest: 'Convertible investment', date: '2027-05-30', stage: 'Funds received', owner: 'Deon Orina', note: 'Note signed 15 June. Funds received 18 June.' },
    { id: 'e8', name: 'James Kirui', category: 'Individual investor', country: 'Kenya', range: 'KSh 100,000 to 250,000', interest: 'Exploring available opportunities', date: '2027-06-25', stage: 'Documents sent', owner: 'Kelvin Mukaria', note: 'Note agreement sent 10 July.' },
  ],
  stages: ['New', 'Contacted', 'Due diligence', 'Documents sent', 'Funds received', 'Declined'],

  filings: [
    { title: 'Return of allotment for note conversions', authority: 'Business Registration Service', due: '2027-07-31', status: 'Not due yet', note: 'Only when notes convert to shares.' },
    { title: 'Update beneficial ownership register', authority: 'Business Registration Service', due: '2027-07-20', status: 'In progress', note: 'Confirm whether any new holder crosses the threshold.' },
    { title: 'Circulate FY 2026 financial statements to members', authority: 'Companies Act, 2015', due: '2027-08-15', status: 'Done', note: 'Sent with the April update.' },
    { title: 'Annual return', authority: 'Business Registration Service', due: '2027-09-30', status: 'Upcoming', note: 'Due each year after the anniversary of incorporation.' },
    { title: 'Corporate income tax return FY 2026', authority: 'Kenya Revenue Authority', due: '2027-06-30', status: 'Done', note: 'Filed 22 June.' },
    { title: 'ODPC registration renewal', authority: 'Office of the Data Protection Commissioner', due: '2028-03-01', status: 'Upcoming', note: 'Check the date on the certificate.' },
    { title: 'KYC refresh for Round 1 investors', authority: 'Internal (AML policy)', due: '2028-03-31', status: 'Upcoming', note: 'Annual review of investor KYC records.' },
  ],

  kycChecks: [
    { investor: 'Peter Mwangi', item: 'National ID or passport', status: 'Received' },
    { investor: 'Peter Mwangi', item: 'KRA PIN certificate', status: 'Received' },
    { investor: 'Peter Mwangi', item: 'Proof of address', status: 'Missing' },
    { investor: 'Peter Mwangi', item: 'Source of funds declaration', status: 'Received' },
    { investor: 'Peter Mwangi', item: 'Sanctions and PEP screening', status: 'Clear' },
  ],

  /*
   * Aip has no admin accounts of its own. These are existing Ardena admin
   * accounts (the admins table). aipRole is derived from ardenaRole unless an
   * Owner overrides it; see docs/BACKEND.md.
   */
  admins: [
    { name: 'Deon Orina', email: 'deon@ardena.co.ke', ardenaRole: 'super_admin', role: 'Owner', twoFactor: true, lastActive: '2027-07-15' },
    { name: 'Kelvin Mukaria', email: 'kelvin@ardena.co.ke', ardenaRole: 'manager', role: 'Investor relations', twoFactor: true, lastActive: '2027-07-15' },
    { name: 'Isaac Muchuma', email: 'isaac@ardena.co.ke', ardenaRole: 'finance', role: 'Finance', twoFactor: true, lastActive: '2027-07-12' },
    { name: 'Joan Muse', email: 'joan@ardena.co.ke', ardenaRole: 'customer_service', role: 'No access', twoFactor: true, lastActive: '2027-06-30' },
  ],
  roles: [
    { role: 'Owner', from: 'super_admin, general_admin', can: 'Everything, including access overrides, cap table changes and publishing.' },
    { role: 'Investor relations', from: 'manager', can: 'Pipeline, investors, updates, messages, meetings and votes. Cannot change the cap table.' },
    { role: 'Finance', from: 'finance', can: 'Funds, transactions, financials, metrics and documents. Publishing needs Owner approval.' },
    { role: 'Viewer', from: 'Override only', can: 'Read-only access to everything except KYC files.' },
    { role: 'No access', from: 'customer_service', can: 'Cannot sign in to Aip unless an Owner grants a role.' },
  ],

  audit: [
    { when: '2027-07-15 09:41', who: 'Kelvin Mukaria', what: 'Moved Samuel Ochieng to Contacted' },
    { when: '2027-07-14 16:02', who: 'Amina Wanjiru (investor)', what: 'Downloaded Management accounts Q2 2027' },
    { when: '2027-07-12 11:20', who: 'Isaac Muchuma', what: 'Uploaded Management accounts Q2 2027 (all investors)' },
    { when: '2027-07-10 08:55', who: 'Deon Orina', what: 'Opened resolution: Increase the employee share option pool' },
    { when: '2027-07-08 14:31', who: 'Isaac Muchuma', what: 'Tagged 4 transactions to Round 1 categories' },
    { when: '2027-07-05 07:30', who: 'Deon Orina', what: 'Published June 2027 update to 6 investors' },
    { when: '2027-07-04 10:12', who: 'Kelvin Mukaria', what: 'Invited Peter Mwangi to the portal' },
  ],
}
