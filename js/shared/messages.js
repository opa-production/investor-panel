/* Shared by investor and admin: one inbox panel, conversations on the left and the thread on the right. */
;(() => {
  const A = window.Aip
  const D = A.D
  const S = A.S
  const { esc, date } = A.f
  const sh = A.shared = A.shared || {}

  /* Who the conversation is with, from the viewer's side. Admins see the investor. */
  const other = (t, admin) => (admin ? t.investor || 'Investor' : t.with || 'Investor relations')

  sh.messages = (admin) => {
    if (S.loading) return A.ui.panel('Conversations', '')
    if (!D.threads.length) {
      return `<section class="panel">${A.ui.empty('No messages yet', admin
        ? 'Questions from investors arrive here. Reply within the target set in Portal settings.'
        : 'Ask the investor relations team anything about your investment or an update.', { icon: 'chat', action: admin ? '' : '<button class="btn btn-primary" data-action="newThread">New message</button>' })}</section>`
    }
    const th = D.threads.find((t) => t.id === S.thread) || D.threads[0]
    const last = (t) => (t.messages.length ? date(t.messages[t.messages.length - 1].date) : '')
    const list = D.threads.map((t) => `<li class="click${t.id === th.id ? ' active' : ''}" data-action="thread" data-id="${t.id}" role="button" tabindex="0"${t.id === th.id ? ' aria-current="true"' : ''}>
        <div><div class="t">${esc(t.subject)}</div><div class="s">${esc(other(t, admin))}${last(t) ? ` &middot; ${last(t)}` : ''}</div></div>
        <div class="r">${t.unread ? `<span class="tag info">${t.unread} new</span>` : ''}</div></li>`).join('')
    const msgs = th.messages.map((m) => {
      const mine = admin ? !m.me : m.me
      return `<div class="msg ${mine ? 'me' : ''}"><div class="m">${esc(admin && m.me ? other(th, true) : m.from)} &middot; ${m.date}</div><p>${esc(m.text)}</p></div>`
    }).join('') || A.ui.empty('No messages in this conversation', '', { icon: 'chat', small: true })

    return `<section class="panel inbox">
      <div class="inbox-list">
        <div class="inbox-head"><div><h2>Conversations</h2><p>${D.threads.length} threads</p></div></div>
        <ul class="rows">${list}</ul>
      </div>
      <div class="inbox-thread">
        <div class="inbox-head"><div><h2>${esc(th.subject)}</h2><p>With ${esc(other(th, admin))}</p></div></div>
        <div class="thread" id="thread">${msgs}</div>
        <form class="composer" data-form="send" data-id="${th.id}">
          <div class="compose-box">
            <label class="sr" for="reply">Reply</label>
            <textarea id="reply" class="textarea" placeholder="Write a reply" rows="2" required></textarea>
            <button class="send" aria-label="Send message" title="Send">${A.ui.icon('send')}</button>
          </div>
          <p class="small">Enter to send. Shift and Enter for a new line.</p>
        </form>
      </div>
    </section>`
  }

  /* Keep the newest message in view, and send on Enter. */
  sh.scrollThread = () => { const t = document.getElementById('thread'); if (t) t.scrollTop = t.scrollHeight }
  document.addEventListener('keydown', (e) => {
    if (e.target.id === 'reply' && e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); e.target.form.requestSubmit() }
  })

  A.action('thread', (el, d) => {
    S.thread = d.id
    D.threads.find((x) => x.id === d.id).unread = 0
    A.refresh()
  })
  A.action('ask', (el, d) => {
    S.thread = null
    location.hash = '#/i/messages'
    setTimeout(() => { const ta = document.getElementById('reply'); if (ta) { ta.value = `About "${d.title}": `; ta.focus() } }, 50)
  })
  A.action('newThread', () => A.ui.formDrawer('New message', 'Goes to the investor relations team.', [['Subject', 'input'], ['Message', 'textarea']], 'Send', 'Message sent'))

  A.onSubmit('send', (form) => {
    const ta = form.querySelector('textarea')
    if (!ta.value.trim()) return
    const t = D.threads.find((x) => x.id === form.dataset.id)
    const admin = S.role === 'admin'
    const now = new Date()
    const time = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`
    t.messages.push({ me: !admin, from: admin ? (S.user && S.user.name) || 'Ardena team' : 'You', date: `${D.today} ${time}`, text: ta.value.trim() })
    t.unread = 0
    S.thread = t.id
    A.refresh()
    document.getElementById('reply').focus()
    A.ui.toast('Message sent')
  })
})()
