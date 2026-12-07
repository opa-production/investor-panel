/* Shared by investor and admin: the document library. */
;(() => {
  const A = window.Aip
  const D = A.D
  const S = A.S
  const { date, esc, label, size } = A.f
  const { panel, table } = A.ui
  const sh = A.shared = A.shared || {}

  sh.documents = (admin) => {
    const all = D.documents || []
    const cats = ['all', ...new Set(all.map((d) => d.category))]
    const f = cats.includes(S.docFilter) ? S.docFilter : 'all'
    const docs = all.filter((d) => f === 'all' || d.category === f)
    const filter = `<div class="filter">${A.ctl.select({ id: 'docf', options: cats.map((c) => ({ value: c, label: c === 'all' ? 'All categories' : label(c) })), value: f, change: 'docCat', label: 'Filter documents by category' })}</div>`
    const type = (d) => ({ 'application/pdf': 'PDF', 'image/png': 'PNG', 'image/jpeg': 'JPG' }[d.content_type] || 'File')
    return panel(f === 'all' ? 'Documents' : label(f), table(['Document', 'Category', ...(admin ? ['Visible to', '#Downloads'] : []), 'Added', 'Version', ''], docs.map((d) => `<tr><td><strong>${esc(d.name)}</strong><span class="sub">${type(d)}${d.size_bytes ? ' &middot; ' + size(d.size_bytes) : ''}</span></td><td>${label(d.category)}</td>${admin ? `<td>${d.scope === 'all' ? 'All investors' : esc(d.investor_name || 'One investor')}</td><td class="num">${d.downloads || 0}</td>` : ''}<td>${date(d.created_at)}</td><td>v${d.version || 1}</td><td class="num"><button class="link" data-action="download" data-id="${d.id}" data-name="${esc(d.name)}">Download</button>${admin && A.q.can('documents.write') ? ` &nbsp;<button class="link" data-action="docVersion" data-id="${d.id}" data-name="${esc(d.name)}">New version</button>` : ''}${admin && A.q.can('documents.delete') ? ` &nbsp;<button class="link" data-action="docDelete" data-id="${d.id}" data-name="${esc(d.name)}">Delete</button>` : ''}</td></tr>`),
      all.length ? ['No documents in this category', 'Choose another category to see more.', { icon: 'doc' }]
        : admin ? ['No documents yet', 'Upload agreements, statements and board papers. You choose who can see each one.', { icon: 'doc', action: A.q.can('documents.write') ? '<button class="btn btn-primary" data-action="upload">Upload document</button>' : '' }]
          : ['No documents yet', 'Your agreements, certificates and company documents will appear here.', { icon: 'doc' }]),
    { sub: admin ? 'Investor downloads are watermarked with their name and logged.' : 'Files are watermarked with your name. Please do not share them outside your advisers.', action: all.length ? filter : '' })
  }

  A.action('docCat', (el) => { S.docFilter = el.value; A.refresh() })
  A.action('download', (el, d) => {
    if (!d.id) return
    const path = `/aip/${S.role === 'admin' ? 'admin' : 'investor'}/documents/${d.id}/download`
    A.run(el, () => A.api.download(path, d.name || 'document'), `Downloading "${d.name}"`).catch(() => {})
  })
})()
