/* Admin: Documents (data room). /aip/admin/documents: upload, new version, delete. */
;(() => {
  const A = window.Aip
  const D = A.D
  const { sum } = A.q
  const { formDrawer } = A.ui

  const CATEGORIES = [['legal', 'Legal'], ['financials', 'Financial statements'], ['board', 'Board and shareholder'], ['personal', 'Personal documents'], ['general', 'General']]

  A.page('admin', 'documents', {
    title: 'Documents',
    render: () => {
      const docs = D.documents || []
      return A.ui.toolbar(A.q.can('documents.write') ? '<button class="btn btn-primary" data-action="upload">Upload document</button>' : '') +
        A.ui.stats([
          ['Documents', String(docs.length), 'Latest versions'],
          ['Shared with all investors', String(docs.filter((d) => d.scope === 'all').length), 'Watermarked per investor'],
          ['Personal documents', String(docs.filter((d) => d.scope === 'investor').length), 'Visible to one investor'],
          ['Downloads', String(sum(docs, (d) => d.downloads)), 'Every download is logged'],
        ]) + A.shared.documents(true)
    },
  })

  A.action('upload', () => formDrawer('Upload document', 'Choose carefully who can see it. Investors are notified. Personal documents go to one investor only.', [
    ['File (PDF, PNG or JPG)', 'file', null, { name: 'file' }],
    ['Name', 'input', null, { name: 'name', required: true }],
    ['Category', 'select', CATEGORIES.map(([value, label]) => ({ value, label })), { name: 'category' }],
    ['Visible to', 'select', [{ value: 'all', label: 'All investors' }, ...(D.investors || []).map((i) => ({ value: String(i.id), label: i.name }))], { name: 'scope' }],
  ], 'Upload', async (v) => {
    if (!v.file) throw new Error('Choose a file first.')
    const fd = new FormData()
    fd.append('file', v.file)
    fd.append('name', v.name)
    fd.append('category', v.category)
    fd.append('scope', v.scope)
    await A.api.upload('/aip/admin/documents', fd)
    A.reload()
    return `"${v.name}" uploaded`
  }))

  A.action('docVersion', (el, d) => formDrawer('New version', `Replaces "${d.name}". The old version is kept.`, [['File (PDF, PNG or JPG)', 'file', null, { name: 'file' }]], 'Upload', async (v) => {
    if (!v.file) throw new Error('Choose a file first.')
    const fd = new FormData()
    fd.append('file', v.file)
    await A.api.upload(`/aip/admin/documents/${d.id}/versions`, fd)
    A.reload()
    return 'New version uploaded'
  }))

  A.action('docDelete', (el, d) => {
    if (el.dataset.confirm !== '1') { el.dataset.confirm = '1'; el.textContent = 'Confirm delete'; setTimeout(() => { if (el.isConnected) { el.dataset.confirm = ''; el.textContent = 'Delete' } }, 4000); return }
    A.run(el, () => A.api.del(`/aip/admin/documents/${d.id}`), `"${d.name}" deleted`).then(() => A.reload()).catch(() => {})
  })
})()
