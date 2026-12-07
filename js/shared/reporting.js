/* Shared by investor and admin: updates list and detail, financials table, update body. */
;(() => {
  const A = window.Aip
  const D = A.D
  const { kes, date, esc, label, month } = A.f
  const { tag, table, rows, empty } = A.ui
  const sh = A.shared = A.shared || {}

  /* An update's body_json is { sections: [{ title, text }] }. Text is plain; blank lines start paragraphs. */
  sh.sections = (u) => ((u && u.body && u.body.sections) || []).filter((s) => s && (s.text || '').trim())
  const para = (t) => esc(t).split(/\n{2,}/).map((p) => `<p>${p.replace(/\n/g, '<br>')}</p>`).join('')

  sh.updatesList = (admin) => {
    const list = D.updates || []
    return rows(list.map((u) => `<li class="click" data-action="openUpdate" data-id="${u.id}" role="button" tabindex="0"><div><div class="t">${esc(u.title)}</div><div class="s">${esc(u.summary || month(u.period))}</div></div><div class="r">${admin ? tag(u.status) : u.read_at ? '' : tag('new', 'Unread')}<div class="small mt-1">${u.published_at ? date(u.published_at) : 'Created ' + date(u.created_at)}${admin && u.status === 'published' ? ` &middot; read by ${u.reads || 0}` : ''}</div></div></li>`),
      admin ? ['No updates yet', 'Write the first investor update. It goes to an Owner for approval before investors see it.', { icon: 'doc', action: A.q.can('updates.write') ? '<a class="btn btn-primary" href="#/a/updates/new">New update</a>' : '' }]
        : ['No updates yet', 'Updates from the Ardena team will appear here.', { icon: 'doc' }])
  }

  sh.updateDetail = (admin) => {
    const u = D.update
    A.ui.toolbar(`<a class="btn btn-quiet" href="${A.base()}updates">${A.ui.icon('back')} All updates</a>` +
      (u && !admin ? `<button class="btn btn-line" data-action="ask" data-title="${esc(u.title)}">Ask a question</button>` : ''))
    if (!u) return `<section class="panel">${empty('Update not found', 'It may have been removed or not published yet.', { icon: 'doc' })}</section>`
    const secs = sh.sections(u)
    return A.ui.stats([
      ['Period', month(u.period), ''],
      [u.published_at ? 'Published' : 'Status', u.published_at ? date(u.published_at) : label(u.status), ''],
      ['Sections', String(secs.length), 'Standard structure'],
      admin ? ['Status', label(u.status), ''] : ['Read', u.read_at ? date(u.read_at) : 'Now', 'Marked read when opened'],
    ]) + `<section class="panel"><article class="article panel-body"><h1>${esc(u.title)}</h1>${u.summary ? `<p class="mt-2" style="font-size:1.05rem">${esc(u.summary)}</p>` : ''}
      ${secs.map((s) => `<h2>${esc(s.title)}</h2>${para(s.text)}`).join('') || '<p class="empty">No sections in this update.</p>'}</article></section>`
  }

  sh.financialsTable = (list, admin) => table(['Period', 'Kind', '#Revenue', '#Costs', '#Net result', ...(admin ? ['Status'] : []), ''], (list || []).map((f) => `<tr><td><strong>${esc(f.period)}</strong></td><td>${tag(f.kind)}</td><td class="num">${kes(f.revenue)}</td><td class="num">${kes(f.costs)}</td><td class="num">${kes(f.net)}</td>${admin ? `<td>${tag(f.status)}</td>` : ''}<td class="num">${f.document_id && !admin ? `<button class="link" data-action="download" data-id="${f.document_id}" data-name="${esc(f.period)} accounts">PDF</button>` : ''}${admin && f.status === 'draft' && A.q.can('financials.publish') ? `<button class="link" data-action="publishStatement" data-id="${f.id}" data-period="${esc(f.period)}">Publish</button>` : ''}</td></tr>`),
    admin ? ['No statements yet', 'Upload quarterly management accounts or audited statements with their headline figures.', { icon: 'chart', action: A.q.can('financials.write') ? '<button class="btn btn-primary" data-action="addStatement">Add statement</button>' : '' }]
      : ['No financial statements yet', 'Quarterly management accounts and audited statements appear here once published.', { icon: 'chart' }])

  A.action('openUpdate', (el, d) => { location.hash = A.base() + 'updates/' + d.id })
})()
