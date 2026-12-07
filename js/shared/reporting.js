/* Shared by investor and admin: metrics table, financials table, updates list and update detail. */
;(() => {
  const A = window.Aip
  const D = A.D
  const { n, kes, pct, date } = A.f
  const { tag, table } = A.ui
  const sh = A.shared = A.shared || {}

  const val = (m, v) => (m.unit === 'KSh' ? kes(v) : n(v))

  sh.metricsTable = (admin) => {
    const rows = D.metrics.filter((m) => admin || m.status === 'Verified').map((m) => {
      const ch = m.prev ? (m.value - m.prev) / m.prev : 0
      return `<tr${admin ? ` class="click" data-action="metric" data-key="${m.key}"` : ''}><td class="wrap"><strong>${m.label}</strong><span class="sub">${m.definition}</span></td><td class="num"><strong>${val(m, m.value)}</strong></td><td class="num">${val(m, m.prev)}</td><td class="num">${ch >= 0 ? '+' : ''}${pct(ch)}</td>${admin ? `<td>${tag(m.status)}</td>` : ''}</tr>`
    })
    return table(['Metric', '#June 2027', '#May 2027', '#Change', ...(admin ? ['Status'] : [])], rows)
  }

  sh.updatesList = (admin) => {
    const list = D.updates.filter((u) => admin || u.status === 'Published')
    return `<ul class="rows">${list.map((u) => `<li class="click" data-action="openUpdate" data-id="${u.id}" role="button" tabindex="0"><div><div class="t">${u.title}</div><div class="s">${u.summary}</div></div><div class="r">${admin ? tag(u.status) : ''}<div class="small${admin ? ' mt-1' : ''}">${u.status === 'Published' ? date(u.date) : 'Scheduled ' + date(u.date)}${admin && u.status === 'Published' ? ` &middot; read by ${u.reads}` : ''}</div></div></li>`).join('')}</ul>`
  }

  sh.updateDetail = (id, admin) => {
    const u = D.updates.find((x) => x.id === id)
    if (!u) return '<p class="empty">Update not found.</p>'
    const [who, role] = u.author.split(', ')
    A.ui.toolbar(`<a class="btn btn-quiet" href="${A.base()}updates">${A.ui.icon('back')} All updates</a>` +
      (admin ? '' : `<button class="btn btn-line" data-action="ask" data-title="${u.title}">Ask a question</button>`))
    return A.ui.stats([
      ['Period', u.period, u.audience],
      [u.status === 'Published' ? 'Published' : 'Scheduled', date(u.date), u.status],
      ['Written by', who, role || ''],
      admin ? ['Read by', `${u.reads} of ${D.investors.length}`, 'Investors who opened it'] : ['Sections', String(u.sections.length), 'Standard structure'],
    ]) + `<section class="panel"><article class="article panel-body"><h1>${u.title}</h1><p class="mt-2" style="font-size:1.05rem">${u.summary}</p>
      ${u.sections.map(([h, b]) => `<h2>${h}</h2>${b}`).join('') || '<p class="empty">No content yet.</p>'}</article></section>`
  }

  sh.financialsTable = () => table(['Period', '#Revenue', '#Gross booking value', '#Costs', '#Net result', '#Cash at end', 'Status'],
    D.financials.map((f) => `<tr><td><strong>${f.period}</strong></td><td class="num">${kes(f.revenue)}</td><td class="num">${kes(f.gbv)}</td><td class="num">${kes(f.costs)}</td><td class="num">${kes(f.net)}</td><td class="num">${kes(f.cashEnd)}</td><td>${tag(f.status)}</td></tr>`))

  A.action('openUpdate', (el, d) => { location.hash = A.base() + 'updates/' + d.id })
})()
