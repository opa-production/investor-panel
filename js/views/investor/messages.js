/* Investor: Messages with investor relations. */
;(() => {
  const A = window.Aip
  const D = A.D
  const { date } = A.f
  const { sum } = A.q

  A.page('investor', 'messages', {
    title: 'Messages',
    render() {
      const last = D.threads.flatMap((t) => t.messages || []).filter((m) => !m.me).map((m) => m.date).sort().pop()
      return A.ui.toolbar('<button class="btn btn-primary" data-action="newThread">New message</button>') +
        A.ui.stats([
          ['Conversations', String(D.threads.length), 'With investor relations'],
          ['Unread replies', String(sum(D.threads, (t) => t.unread)), 'Marked as read when opened'],
          ['Reply target', '2 business days', 'Usually the same day'],
          ['Last reply', last ? date(last) : A.f.DASH, 'From the Ardena team'],
        ]) + A.shared.messages(false)
    },
  })
})()
