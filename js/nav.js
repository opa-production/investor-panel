/*
 * Sidebar menus for each role: [group, [[pageId, label, badge?], ...]].
 * A badge is a function returning a number; when above zero it shows as a
 * coloured count beside the item. To add a page, add its file under
 * js/views/<role>/, a <script> tag in index.html, and a line here.
 */
;(() => {
  const A = window.Aip
  const D = A.D
  const { sum } = A.q

  const unreadMessages = () => sum(D.threads, (t) => t.unread)

  A.nav = {
    investor: [
      ['Portfolio', [['overview', 'Overview'], ['holding', 'My holding'], ['documents', 'Documents']]],
      ['Company', [['updates', 'Updates'], ['metrics', 'Company metrics'], ['funds', 'Use of funds'], ['financials', 'Financials']]],
      ['Governance', [
        ['meetings', 'Meetings and votes', () => D.resolutions.filter((r) => r.status === 'Open' && !r.myVote).length],
        ['messages', 'Messages', unreadMessages],
      ]],
      ['Account', [['profile', 'Profile and security']]],
    ],
    admin: [
      ['Overview', [['dashboard', 'Dashboard']]],
      ['Investors', [
        ['pipeline', 'Enquiry pipeline', () => D.enquiries.filter((e) => e.stage === 'New').length],
        ['investors', 'Investors'],
        ['rounds', 'Rounds and cap table'],
        ['compliance', 'KYC and filings', () => D.kycChecks.filter((k) => k.status === 'Missing').length],
      ]],
      ['Reporting', [['updates', 'Updates', () => D.updates.filter((u) => u.status === 'Draft').length], ['metrics', 'Metrics', () => D.metrics.filter((m) => m.status === 'Draft').length], ['funds', 'Use of funds'], ['financials', 'Financials'], ['documents', 'Documents']]],
      ['Governance', [['meetings', 'Meetings and votes'], ['messages', 'Messages', unreadMessages]]],
      ['Settings', [['team', 'Team and roles'], ['audit', 'Audit log'], ['settings', 'Portal settings']]],
    ],
  }
})()
