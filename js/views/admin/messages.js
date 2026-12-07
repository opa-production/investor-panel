/* Admin: Messages from investors. */
;(() => {
  const A = window.Aip
  A.page('admin', 'messages', {
    title: 'Messages',
    render: () => A.ui.stats([
        ['Conversations', String(A.D.threads.length), 'With investors'],
        ['Unread', String(A.q.sum(A.D.threads, (t) => t.unread)), 'Waiting for a reply'],
        ['Reply target', '2 business days', 'Set in Portal settings'],
        ['Typical reply', '5 hours', 'Last 30 days'],
      ]) + A.shared.messages(true),
  })
})()
