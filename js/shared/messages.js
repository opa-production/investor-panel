/* Shared by investor and admin: message threads with investor relations. */
;(() => {
  const A = window.Aip
  const D = A.D
  const S = A.S
  const { esc, date } = A.f
  const { panel } = A.ui
  const sh = A.shared = A.shared || {}

  sh.messages = (admin) => {
    const th = D.threads.find((t) => t.id === S.thread) || D.threads[0]
    const list = `<ul class="rows">${D.threads.map((t) => `<li class="click${t.id === th.id ? ' active' : ''}" data-action="thread" data-id="${t.id}" role="button" tabindex="0"><div><div class="t">${t.subject}</div><div class="s">${admin ? 'Amina Wanjiru' : t.with} &middot; ${date(t.messages[t.messages.length - 1].date)}</div></div><div class="r">${t.unread ? `<span class="tag info">${t.unread} new</span>` : ''}</div></li>`).join('')}</ul>`
    const msgs = th.messages.map((m) => {
      const mine = admin ? !m.me : m.me
      return `<div class="msg ${mine ? 'me' : ''}"><div class="m">${esc(admin && m.me ? 'Amina Wanjiru' : m.from)} &middot; ${m.date}</div><p>${esc(m.text)}</p></div>`
    }).join('')
    return `<div class="grid g-12">
      ${panel('Conversations', list, { action: admin ? '' : '<button class="btn btn-quiet" data-action="newThread">New message</button>' })}
      ${panel(th.subject, `<div class="thread">${msgs}</div><form class="composer" data-form="send" data-id="${th.id}"><label class="sr" for="reply">Reply</label><textarea id="reply" class="textarea" placeholder="Write a reply" required></textarea><button class="btn btn-primary">Send</button></form>`, { sub: admin ? 'With Amina Wanjiru' : 'With ' + th.with })}
    </div>`
  }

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
    t.messages.push({ me: !admin, from: admin ? 'Kelvin Mukaria, COO' : 'You', date: D.today + ' 10:00', text: ta.value.trim() })
    t.unread = 0
    S.thread = t.id
    A.refresh()
    A.ui.toast('Message sent')
  })
})()
