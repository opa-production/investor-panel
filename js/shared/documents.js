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
    return `<div class="tabs" role="tablist">${cats.map((c) => `<button role="tab" aria-selected="${c === f}" data-action="docCat" data-cat="${c}">${c}</button>`).join('')}</div>
      ${panel('Documents', table(['Document', 'Category', ...(admin ? ['Visible to'] : []), 'Date', 'Version', ''], docs.map((d) => `<tr><td><strong>${d.name}</strong><span class="sub">PDF &middot; ${d.size}</span></td><td>${d.category}</td>${admin ? `<td>${who(d.scope)}</td>` : ''}<td>${date(d.date)}</td><td>${d.version}</td><td class="num"><button class="link" data-action="download" data-name="${esc(d.name)}">Download</button></td></tr>`)),
        { sub: admin ? 'Downloads are watermarked with the investor&rsquo;s name and logged.' : 'Files are watermarked with your name. Please do not share them outside your advisers.' })}`
  }

  A.action('docCat', (el, d) => { S.docFilter = d.cat; A.refresh() })
  A.action('download', (el, d) => A.ui.toast(`Downloading "${d.name}" (watermarked)`))
})()
