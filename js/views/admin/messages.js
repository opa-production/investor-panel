/* Admin: Messages from investors. */
;(() => {
  const A = window.Aip
  A.page('admin', 'messages', {
    title: 'Messages',
    render: () => A.ui.stats([
        ['Conversations', String(A.D.threads.length), 'With investors'],
        ['Unread', String(A.q.sum(A.D.threads, (t) => t.unread)), 'Waiting for a reply'],
        ['Reply target', '2 business days', 'Set in Portal settings'],
        ['Replied', String(A.D.threads.filter((t) => t.messages.length && !t.messages[t.messages.length - 1].me).length), 'Last message is from the team'],
      ]) + A.shared.messages(true),
  })
})()
