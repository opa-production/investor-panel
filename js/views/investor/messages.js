/* Investor: Messages with investor relations (#/i/messages[/<thread id>]). /aip/investor/threads. */
;(() => {
  const A = window.Aip
  const D = A.D
  const { date, DASH } = A.f
  const { sum } = A.q

  A.page('investor', 'messages', {
    title: 'Messages',
    render(id) {
      const threads = D.threads || []
      const last = threads.map((t) => t.last_message_at).filter(Boolean).sort().pop()
      return A.ui.toolbar('<button class="btn btn-primary" data-action="newThread">New message</button>') +
        A.ui.stats([
          ['Conversations', String(threads.length), 'With investor relations'],
          ['Unread replies', String(sum(threads, (t) => t.unread)), 'Marked as read when opened'],
          ['Reply target', `${(D.settings && D.settings.reply_target_days) || 2} business days`, 'Usually sooner'],
          ['Last activity', last ? date(last) : DASH, 'Most recent message'],
        ]) + A.shared.messages(false, id)
    },
  })
})()
