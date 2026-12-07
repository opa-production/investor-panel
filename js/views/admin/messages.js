/* Admin: Messages with investors (#/a/messages[/<thread id>]). /aip/admin/threads and /broadcasts. */
;(() => {
  const A = window.Aip
  const D = A.D
  const { label } = A.f

  A.page('admin', 'messages', {
    title: 'Messages',
    render: (id) => {
      const threads = D.threads || []
      const tools = D.threads === null ? '' : [A.q.isOwner() ? '<button class="btn btn-quiet" data-action="broadcast">Message all investors</button>' : '', A.q.can('messages.write') ? '<button class="btn btn-primary" data-action="newThread">New message</button>' : ''].join('')
      return A.ui.toolbar(tools) + A.ui.stats([
        ['Conversations', String(threads.length), 'With investors'],
        ['Unread', String(A.q.sum(threads, (t) => t.unread)), 'Waiting for a reply'],
        ['Reply target', `${(D.settings && D.settings.reply_target_days) || 2} business days`, 'Set in Portal settings'],
        ['Investors', String((D.investors || []).filter((i) => i.status === 'active').length), 'Active on Aip'],
      ]) + A.shared.messages(true, id)
    },
  })

  A.action('broadcast', () => A.ui.formDrawer('Message all investors', 'Sent by email and shown in each investor&rsquo;s notifications. Replies arrive as conversations.', [
    ['Audience', 'select', [{ value: 'all', label: 'All active investors' }, ...(D.rounds || []).map((r) => ({ value: String(r.id), label: `Investors in ${r.name}` }))], { name: 'audience' }],
    ['Subject', 'input', null, { name: 'subject', required: true }],
    ['Message', 'textarea', null, { name: 'body', required: true }],
  ], 'Send', async (v) => {
    const r = await A.api.post('/aip/admin/broadcasts', { subject: v.subject, body: v.body, audience: v.audience === 'all' ? 'all' : Number(v.audience) })
    A.reload()
    return r && r.recipients !== undefined ? `Sent to ${r.recipients} investor${r.recipients === 1 ? '' : 's'}` : 'Message sent'
  }))
})()
