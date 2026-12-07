/*
 * Sidebar menus for each role: [group, [[pageId, label, countKey?, perm?], ...]].
 * countKey names a field of /aip/nav-counts; above zero it shows as a coloured
 * count. perm hides the item from admins whose Aip role lacks it (/aip/me).
 * To add a page, add its file under js/views/<role>/, a <script> tag in
 * index.html, and a line here.
 */
;(() => {
  const A = window.Aip

  A.nav = {
    investor: [
      ['Portfolio', [['overview', 'Overview'], ['holding', 'My holding'], ['documents', 'Documents']]],
      ['Company', [['updates', 'Updates'], ['metrics', 'Company metrics'], ['funds', 'Use of funds'], ['financials', 'Financials']]],
      ['Governance', [['meetings', 'Meetings and votes', 'votes'], ['messages', 'Messages', 'messages']]],
      ['Account', [['profile', 'Profile and security']]],
    ],
    admin: [
      ['Overview', [['dashboard', 'Dashboard', null, 'dashboard.view']]],
      ['Investors', [
        ['pipeline', 'Enquiry pipeline', 'enquiries', 'pipeline.view'],
        ['investors', 'Investors', null, 'investors.view'],
        ['company', 'Company register', null, 'captable.view'],
        ['rounds', 'Rounds and cap table', null, 'rounds.view'],
        ['compliance', 'KYC and filings', 'kyc', 'filings.view'],
      ]],
      ['Reporting', [
        ['updates', 'Updates', 'updates', 'updates.view'],
        ['metrics', 'Metrics', 'metrics', 'metrics.view'],
        ['funds', 'Use of funds', null, 'funds.view'],
        ['financials', 'Financials', null, 'financials.view'],
        ['documents', 'Documents', null, 'documents.view'],
      ]],
      ['Governance', [['meetings', 'Meetings and votes', null, 'meetings.view'], ['messages', 'Messages', 'messages', 'messages.view']]],
      ['Settings', [['team', 'Team and roles', null, 'team.view'], ['audit', 'Audit log', null, 'audit.view'], ['settings', 'Portal settings', null, 'settings.view']]],
    ],
  }
})()
