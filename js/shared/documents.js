/* Shared by investor and admin: the document library. */
;(() => {
  const A = window.Aip
  const D = A.D
  const S = A.S
  const { date, esc } = A.f
  const { panel, table } = A.ui
  const sh = A.shared = A.shared || {}

  sh.documents = (admin) => {
    const visible = D.documents.filter((d) => admin || d.scope === 'all' || d.scope === D.currentInvestorId)
    const cats = ['All', ...new Set(visible.map((d) => d.category))]
    const f = cats.includes(S.docFilter) ? S.docFilter : 'All'
    const docs = visible.filter((d) => f === 'All' || d.category === f)
    const who = (s) => (s === 'all' ? 'All investors' : (D.investors.find((i) => i.id === s) || {}).name)
    const filter = `<div class="filter">${A.ctl.select({ id: 'docf', options: cats.map((c) => ({ value: c, label: c === 'All' ? 'All categories' : c })), value: f, change: 'docCat', label: 'Filter documents by category' })}</div>`
    return `${panel(f === 'All' ? 'Documents' : f, table(['Document', 'Category', ...(admin ? ['Visible to'] : []), 'Date', 'Version', ''], docs.map((d) => `<tr><td><strong>${d.name}</strong><span class="sub">PDF &middot; ${d.size}</span></td><td>${d.category}</td>${admin ? `<td>${who(d.scope)}</td>` : ''}<td>${date(d.date)}</td><td>${d.version}</td><td class="num"><button class="link" data-action="download" data-name="${esc(d.name)}">Download</button></td></tr>`),
      visible.length ? ['No documents in this category', 'Choose another category to see more.', { icon: 'doc' }]
        : admin ? ['No documents yet', 'Upload agreements, statements and board papers. You choose who can see each one.', { icon: 'doc', action: '<button class="btn btn-primary" data-action="upload">Upload document</button>' }]
          : ['No documents yet', 'Your agreements, certificates and company documents will appear here.', { icon: 'doc' }]),
        { sub: admin ? 'Downloads are watermarked with the investor&rsquo;s name and logged.' : 'Files are watermarked with your name. Please do not share them outside your advisers.', action: visible.length ? filter : '' })}`
  }

  A.action('docCat', (el) => { S.docFilter = el.value; A.refresh() })
  A.action('download', (el, d) => A.ui.toast(`Downloading "${d.name}" (watermarked)`))
})()
