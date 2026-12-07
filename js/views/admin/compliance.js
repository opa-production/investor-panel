/* Admin: KYC and filings. /aip/admin/kyc and /aip/admin/filings. */
;(() => {
  const A = window.Aip
  const D = A.D
  const { date, daysTo, inDays, esc, label } = A.f
  const { stats, panel, table, tag, formDrawer, empty } = A.ui

  A.page('admin', 'compliance', {
    title: 'KYC and filings',
    render() {
      const kyc = D.kyc
      const filings = D.filings || []
      const canKyc = kyc !== null && A.q.can('kyc.write')
      const owner = A.q.isOwner()
      const open = filings.filter((f) => f.status !== 'filed')
      const addFiling = owner ? '<button class="btn btn-primary" data-action="addFiling">Add filing</button>' : ''
      return stats([
          ['Open filings', String(open.length), 'Confirm dates with the company secretary'],
          ['Due in 30 days', String(open.filter((f) => f.due_on && daysTo(f.due_on) <= 30).length), 'Shown on the dashboard within 14 days'],
          ['KYC checks pending', kyc === null ? A.f.DASH : String(kyc.filter((k) => k.status === 'pending').length), 'Funds wait until complete'],
          ['Filed', String(filings.filter((f) => f.status === 'filed').length), 'BRS, KRA and members'],
        ]) +
        `<div class="grid g2">
          ${panel('KYC checks', kyc === null ? empty('KYC is restricted', 'Only Owners and Investor relations can see KYC files.', { icon: 'check' })
            : table(['Investor', 'Check', 'Status', ''], kyc.map((k) => `<tr><td>${esc(k.investor_name)}</td><td>${label(k.check)}${k.note ? `<span class="sub">${esc(k.note)}</span>` : ''}</td><td>${tag(k.status)}</td><td class="num">${k.file_document_id ? `<button class="link" data-action="kycFile" data-id="${k.id}">File</button> &nbsp;` : ''}${canKyc ? `<button class="link" data-action="kycReview" data-id="${k.id}">Review</button>` : ''}</td></tr>`),
              ['No KYC checks yet', 'Each invited investor gets four checks: ID, proof of address, source of funds, and sanctions and PEP screening.', { icon: 'check' }]),
            { sub: 'Funds are only accepted once every check is approved.' })}
          ${panel('Rules we follow', `<ul class="rows">
            <li><div><div class="t">Bank transfer only</div><div class="s">No cash and no payments to personal accounts. Each transfer must come from an account in the investor&rsquo;s own name.</div></div></li>
            <li><div><div class="t">Documents before money</div><div class="s">Signed agreement and board approval before funds are received.</div></div></li>
            <li><div><div class="t">Screen every investor</div><div class="s">Identity, source of funds, sanctions and politically exposed person checks.</div></div></li>
            <li><div><div class="t">Keep records</div><div class="s">KYC files are restricted to the Owner and Investor relations roles.</div></div></li></ul>`)}
        </div>
        ${panel('Filings calendar', table(['Filing', 'Authority', 'Due', 'Status', ''], filings.map((f) => `<tr><td><strong>${esc(f.title)}</strong></td><td>${esc(f.authority) || A.f.DASH}</td><td>${date(f.due_on)}${f.status !== 'filed' && f.due_on ? `<span class="sub">${daysTo(f.due_on) < 0 ? 'overdue' : inDays(f.due_on)}</span>` : ''}</td><td>${tag(f.status === 'pending' && f.due_on && daysTo(f.due_on) < 0 ? 'overdue' : f.status)}${f.filed_on ? `<span class="sub">${date(f.filed_on)}</span>` : ''}</td><td class="num">${owner && f.status !== 'filed' ? `<button class="link" data-action="markFiled" data-id="${f.id}" data-title="${esc(f.title)}">Mark filed</button>` : ''}</td></tr>`),
          ['No filings yet', 'Add statutory filings so they show on the calendar and on the dashboard before they fall due.', { icon: 'calendar', action: addFiling }]),
          { action: `<a class="btn btn-quiet" href="#/a/meetings">Calendar</a>${filings.length ? addFiling.replace('btn-primary', 'btn-quiet') : ''}` })}`
    },
  })

  A.action('addFiling', () => formDrawer('Add filing', 'Shown on the admin calendar and on the dashboard 14 days before it is due.', [
    ['Filing', 'input', null, { name: 'title', required: true }],
    ['Authority', 'select', ['Business Registration Service', 'Kenya Revenue Authority', 'Office of the Data Protection Commissioner', 'Capital Markets Authority', 'Internal'], { name: 'authority' }],
    ['Due date', 'date', '', { name: 'due_on' }],
  ], 'Add filing', async (v) => {
    await A.api.post('/aip/admin/filings', { title: v.title, authority: v.authority, due_on: v.due_on || null })
    A.reload()
    return 'Filing added'
  }))

  A.action('markFiled', (el, d) => A.run(el, () => A.api.patch(`/aip/admin/filings/${d.id}`, { status: 'filed' }), `${d.title} marked as filed`).then(() => A.reload()).catch(() => {}))
  A.action('kycFile', (el, d) => A.run(el, () => A.api.download(`/aip/admin/kyc/${d.id}/file`, 'kyc-file')).catch(() => {}))

  A.action('kycReview', (el, d) => {
    const k = (D.kyc || []).find((x) => String(x.id) === d.id)
    if (!k) return
    formDrawer(`${label(k.check)}: ${k.investor_name}`, 'Attach the evidence, then approve or reject the check.', [
      ['Decision', 'select', [{ value: 'approved', label: 'Approve' }, { value: 'rejected', label: 'Reject' }, { value: 'pending', label: 'Leave pending' }], { name: 'status', value: k.status === 'pending' ? 'approved' : k.status }],
      ['Note', 'textarea', null, { name: 'note', value: k.note || '' }],
      ['Evidence file (PDF, PNG or JPG)', 'file', null, { name: 'file' }],
    ], 'Save', async (v) => {
      if (v.file) {
        const fd = new FormData()
        fd.append('file', v.file)
        await A.api.upload(`/aip/admin/kyc/${k.id}/file`, fd)
      }
      await A.api.patch(`/aip/admin/kyc/${k.id}`, { status: v.status, note: v.note || null })
      A.reload()
      return `${label(k.check)} ${v.status === 'pending' ? 'saved' : v.status}`
    })
  })
})()
