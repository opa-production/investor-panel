/* Shared by investor and admin: metrics table, financials table, updates list and update detail. */
;(() => {
  const A = window.Aip
  const D = A.D
  const { n, kes, pct, date } = A.f
  const { tag, table, rows: list, empty } = A.ui
  const sh = A.shared = A.shared || {}

  const val = (m, v) => (m.unit === 'KSh' ? kes(v) : n(v))

  sh.metricsTable = (admin) => {
    const rows = D.metrics.filter((m) => admin || m.status === 'Verified').map((m) => {
      const ch = m.prev ? (m.value - m.prev) / m.prev : NaN
      return `<tr${admin ? ` class="click" data-action="metric" data-key="${m.key}"` : ''}><td class="wrap"><strong>${m.label}</strong><span class="sub">${m.definition}</span></td><td class="num"><strong>${val(m, m.value)}</strong></td><td class="num">${val(m, m.prev)}</td><td class="num">${ch >= 0 ? '+' : ''}${pct(ch)}</td>${admin ? `<td>${tag(m.status)}</td>` : ''}</tr>`
    })
    const period = (D.metrics[0] && D.metrics[0].period) || 'This month'
    return table(['Metric', '#' + period, '#Month before', '#Change', ...(admin ? ['Status'] : [])], rows,
      admin ? ['No metrics yet', 'Add a month to record bookings, vehicles, revenue and the rest. Figures stay as drafts until verified.', { icon: 'chart', action: '<button class="btn btn-primary" data-action="addMetric">Add month</button>' }]
        : ['No verified metrics yet', 'Figures appear here once the team has checked them against their source.', { icon: 'chart' }])
  }

  sh.updatesList = (admin) => {
    const items = D.updates.filter((u) => admin || u.status === 'Published')
    return list(items.map((u) => `<li class="click" data-action="openUpdate" data-id="${u.id}" role="button" tabindex="0"><div><div class="t">${u.title}</div><div class="s">${u.summary}</div></div><div class="r">${admin ? tag(u.status) : ''}<div class="small${admin ? ' mt-1' : ''}">${u.status === 'Published' ? date(u.date) : 'Scheduled ' + date(u.date)}${admin && u.status === 'Published' ? ` &middot; read by ${u.reads}` : ''}</div></div></li>`),
      admin ? ['No updates yet', 'Write the first investor update. It goes to the Owner for approval before investors see it.', { icon: 'doc', action: '<a class="btn btn-primary" href="#/a/updates/new">New update</a>' }]
        : ['No updates yet', 'Monthly updates from the Ardena team will appear here.', { icon: 'doc' }])
  }

  sh.updateDetail = (id, admin) => {
    const u = D.updates.find((x) => x.id === id)
    if (!u) {
      A.ui.toolbar(`<a class="btn btn-quiet" href="${A.base()}updates">${A.ui.icon('back')} All updates</a>`)
      return `<section class="panel">${empty('Update not found', 'It may have been removed or not published yet.', { icon: 'doc' })}</section>`
    }
    const [who, role] = (u.author || '').split(', ')
    A.ui.toolbar(`<a class="btn btn-quiet" href="${A.base()}updates">${A.ui.icon('back')} All updates</a>` +
      (admin ? '' : `<button class="btn btn-line" data-action="ask" data-title="${u.title}">Ask a question</button>`))
    return A.ui.stats([
      ['Period', u.period, u.audience],
      [u.status === 'Published' ? 'Published' : 'Scheduled', date(u.date), u.status],
      ['Written by', who, role || ''],
      admin ? ['Read by', `${u.reads || 0} of ${D.investors.length}`, 'Investors who opened it'] : ['Sections', String((u.sections || []).length), 'Standard structure'],
    ]) + `<section class="panel"><article class="article panel-body"><h1>${u.title}</h1><p class="mt-2" style="font-size:1.05rem">${u.summary}</p>
      ${(u.sections || []).map(([h, b]) => `<h2>${h}</h2>${b}`).join('') || '<p class="empty">No content yet.</p>'}</article></section>`
  }

  sh.financialsTable = () => table(['Period', '#Revenue', '#Gross booking value', '#Costs', '#Net result', '#Cash at end', 'Status'],
    D.financials.map((f) => `<tr><td><strong>${f.period}</strong></td><td class="num">${kes(f.revenue)}</td><td class="num">${kes(f.gbv)}</td><td class="num">${kes(f.costs)}</td><td class="num">${kes(f.net)}</td><td class="num">${kes(f.cashEnd)}</td><td>${tag(f.status)}</td></tr>`),
    ['No financial statements yet', 'Quarterly management accounts and audited statements appear here once uploaded.', { icon: 'chart' }])

  A.action('openUpdate', (el, d) => { location.hash = A.base() + 'updates/' + d.id })
})()
