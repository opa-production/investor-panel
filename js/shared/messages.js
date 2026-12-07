/* Shared by investor and admin: one inbox panel, conversations on the left and the thread on the right. */
;(() => {
  const A = window.Aip
  const D = A.D
  const S = A.S
  const { esc, date, when } = A.f
  const sh = A.shared = A.shared || {}

  sh.messages = (admin) => {
    if (S.loading) return A.ui.panel('Conversations', '')
    if (admin && D.threads === null) return `<section class="panel">${A.ui.empty('Messages are for investor relations', 'Your Aip role can&rsquo;t read investor conversations. An Owner can change this in Team and roles.', { icon: 'chat' })}</section>`
    const threads = D.threads || []
    if (!threads.length) {
      return `<section class="panel">${A.ui.empty('No messages yet', admin
        ? 'Questions from investors arrive here. You can also start a conversation with an investor.'
        : 'Ask the investor relations team anything about your investment or an update.', { icon: 'chat', action: `<button class="btn btn-primary" data-action="newThread">New message</button>` })}</section>`
    }
    const th = D.thread
    const other = (t) => (admin ? t.investor_name || 'Investor' : t.with || 'Investor relations')
    const list = threads.map((t) => `<li class="click${th && t.id === th.id ? ' active' : ''}" data-action="thread" data-id="${t.id}" role="button" tabindex="0"${th && t.id === th.id ? ' aria-current="true"' : ''}>
        <div><div class="t">${esc(t.subject)}</div><div class="s">${esc(other(t))}${t.last_message_at ? ` &middot; ${date(t.last_message_at)}` : ''}</div></div>
        <div class="r">${t.unread && !(th && t.id === th.id) ? `<span class="tag info">${t.unread} new</span>` : ''}</div></li>`).join('')
    const msgs = th ? th.messages.map((m) => {
      const mine = admin ? m.from === 'admin' : m.from === 'investor'
      return `<div class="msg ${mine ? 'me' : ''}"><div class="m">${esc(mine && !admin ? 'You' : m.from_name)} &middot; ${when(m.created_at)}</div><p>${esc(m.body)}</p></div>`
    }).join('') : ''
    const withName = th ? (admin ? th.investor_name || 'Investor' : (threads.find((t) => t.id === th.id) || {}).with || 'Investor relations') : ''

    return `<section class="panel inbox">
      <div class="inbox-list">
        <div class="inbox-head"><div><h2>Conversations</h2><p>${threads.length} thread${threads.length === 1 ? '' : 's'}</p></div></div>
        <ul class="rows">${list}</ul>
      </div>
      <div class="inbox-thread">
        ${th ? `<div class="inbox-head"><div><h2>${esc(th.subject)}</h2><p>With ${esc(withName)}</p></div></div>
        <div class="thread" id="thread">${msgs || A.ui.empty('No messages in this conversation', '', { icon: 'chat', small: true })}</div>
        <form class="composer" data-form="send" data-id="${th.id}">
          <div class="compose-box">
            <label class="sr" for="reply">Reply</label>
            <textarea id="reply" class="textarea" placeholder="Write a reply" rows="2" maxlength="10000" required></textarea>
            <button class="send" aria-label="Send message" title="Send">${A.ui.icon('send')}</button>
          </div>
          <p class="small">Enter to send. Shift and Enter for a new line.</p>
        </form>` : A.ui.empty('Conversation not found', '', { icon: 'chat' })}
      </div>
    </section>`
  }

  /* Keep the newest message in view, and send on Enter. */
  sh.scrollThread = () => { const t = document.getElementById('thread'); if (t) t.scrollTop = t.scrollHeight }
  document.addEventListener('keydown', (e) => {
    if (e.target.id === 'reply' && e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); e.target.form.requestSubmit() }
  })

  A.action('thread', (el, d) => { location.hash = A.base() + 'messages/' + d.id })
  A.action('ask', (el, d) => A.ui.formDrawer('Ask a question', 'Goes to the investor relations team.', [
    ['Subject', 'input', null, { name: 'subject', value: `About "${d.title}"`, required: true }],
    ['Message', 'textarea', null, { name: 'body', required: true }],
  ], 'Send', async (v) => {
    const t = await A.api.post('/aip/investor/threads', { subject: v.subject, body: v.body })
    location.hash = '#/i/messages/' + t.id
    return 'Message sent'
  }))

  A.action('newThread', () => {
    const admin = S.role === 'admin'
    const investors = (D.investors || []).filter((i) => i.status === 'active' || i.status === 'invited')
    if (admin && !investors.length) { A.ui.toast('Invite an investor first.'); return }
    setTimeout(() => { S.composeTo = null }, 0)
    A.ui.formDrawer('New message', admin ? 'Starts a conversation with one investor. They get an email too.' : 'Goes to the investor relations team.', [
      ...(admin ? [['To', 'select', investors.map((i) => ({ value: String(i.id), label: i.name })), { name: 'investor_id', value: S.composeTo }]] : []),
      ['Subject', 'input', null, { name: 'subject', required: true }],
      ['Message', 'textarea', null, { name: 'body', required: true }],
    ], 'Send', async (v) => {
      const t = admin
        ? await A.api.post('/aip/admin/threads', { investor_id: Number(v.investor_id), subject: v.subject, body: v.body })
        : await A.api.post('/aip/investor/threads', { subject: v.subject, body: v.body })
      location.hash = A.base() + 'messages/' + t.id
      return 'Message sent'
    })
  })

  A.onSubmit('send', async (form) => {
    const ta = form.querySelector('textarea')
    const body = ta.value.trim()
    if (!body) return
    const admin = S.role === 'admin'
    const btn = form.querySelector('.send')
    try {
      await A.run(btn, () => A.api.post(`/aip/${admin ? 'admin' : 'investor'}/threads/${form.dataset.id}/messages`, { body }))
      await A.reload()
      const r = document.getElementById('reply')
      if (r) r.focus()
    } catch (e) { /* toast shown */ }
  })
})()
