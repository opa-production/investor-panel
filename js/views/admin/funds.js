/* Admin: Use of funds. Budget against actual and payments. /aip/admin/funds, /transactions, /budget. */
;(() => {
  const A = window.Aip
  const D = A.D
  const S = A.S
  const { kes, kesShort, pct, date, esc } = A.f
  const { stats, toolbar, panel, table, tag, formDrawer } = A.ui

  const cents = (v) => Math.round(Number(v) * 100)

  A.page('admin', 'funds', {
    title: 'Use of funds',
    render() {
      const f = D.funds
      const rounds = D.rounds || []
      const canWrite = A.q.can('funds.write')
      const owner = A.q.isOwner()
      const cats = f ? f.categories.filter((c) => c.id) : []
      const flt = S.txFilter
      const all = D.transactions || []
      const tx = all.filter((t) => flt === 'all' || (flt === 'missing' ? !t.has_receipt : String(t.category_id) === flt))
      const filter = `<div class="filter">${A.ctl.select({ id: 'txf', options: [{ value: 'all', label: 'All payments' }, { value: 'missing', label: 'Missing receipts' }, ...cats.map((c) => ({ value: String(c.id), label: c.name }))], value: flt, change: 'txFilter', label: 'Filter payments' })}</div>`
      const roundPick = rounds.length > 1 ? `<div class="filter">${A.ctl.select({ id: 'frd', options: rounds.map((r) => ({ value: String(r.id), label: r.name })), value: String((f && f.round_id) || ''), change: 'fundsRound', label: 'Round' })}</div>` : ''
      const round = rounds.find((r) => f && r.id === f.round_id)
      const addTx = canWrite && round ? '<button class="btn btn-primary" data-action="addTx">Add payment</button>' : ''
      return toolbar(`${roundPick}${owner && round ? '<button class="btn btn-quiet" data-action="editBudget">Edit budget</button>' : ''}${A.q.can('funds.write') || owner ? (all.length ? '<button class="btn btn-quiet" data-action="exportTx">Export</button>' : '') : ''}${addTx}`) +
        stats([
          [round ? 'Raised in ' + round.name : 'Raised', kesShort(f && f.raised), round ? 'Issued holdings in the round' : 'No round yet'],
          ['Spent to date', kesShort(f && f.spent), f && f.raised ? pct(f.spent / f.raised, 0) + ' of the round' : ''],
          ['Remaining', kesShort(f && f.remaining), f && f.budget_total ? 'Budget ' + kesShort(f.budget_total) : 'No budget set'],
          ['Receipts missing', String((f && f.missing_receipts) || 0), (f && f.missing_receipts) ? 'Attach them to each payment' : 'All supported'],
        ]) +
        `<div class="grid g-21">${A.insights.budgetBars(f)}${A.insights.spendParts(f, 'Share of spending')}</div>` +
        `<div class="grid g2">${A.insights.roundSpend(f)}${panel('Budget lines', table(['Category', '#Budget', '#Spent', 'Receipts'], (f ? f.categories : []).map((c) => `<tr><td><strong>${esc(c.name)}</strong>${c.note ? `<span class="sub">${esc(c.note)}</span>` : ''}</td><td class="num">${kes(c.budget)}</td><td class="num">${kes(c.spent)}</td><td>${c.missing_receipts ? tag('missing', c.missing_receipts + ' missing') : tag('received', 'Complete')}</td></tr>`),
          ['No budget yet', round ? 'An Owner sets the board-approved budget lines for the round.' : 'Create a round first.', { icon: 'money', action: owner && round ? '<button class="btn btn-quiet" data-action="editBudget">Set budget</button>' : '' }]))}</div>
          ${panel('Payments', table(['Date', 'Description', 'Category', '#Amount', 'Receipt', ''], tx.map((t) => `<tr><td>${date(t.date)}</td><td><strong>${esc(t.description)}</strong>${t.source && t.source !== 'manual' ? `<span class="sub">${esc(t.source)}</span>` : ''}</td><td>${esc(t.category || 'Uncategorised')}</td><td class="num">${kes(t.amount)}</td><td>${tag(t.has_receipt ? 'received' : 'missing', t.has_receipt ? 'Received' : 'Missing')}</td><td class="num">${t.has_receipt && A.q.can('funds.view') && A.q.role() !== 'viewer' ? `<button class="link" data-action="receiptGet" data-id="${t.id}">View</button>` : ''}${canWrite ? ` &nbsp;<button class="link" data-action="receiptAdd" data-id="${t.id}">${t.has_receipt ? 'Replace' : 'Attach'}</button> &nbsp;<button class="link" data-action="txDelete" data-id="${t.id}" data-desc="${esc(t.description)}">Delete</button>` : ''}</td></tr>`),
            all.length ? ['No payments match', 'Choose another filter to see more.', { icon: 'money' }]
              : ['No payments yet', 'Record each payment from the round account and tag it to a budget line.', { icon: 'money', action: addTx }]),
            { sub: all.length ? `${tx.length} shown` : '', action: all.length ? filter : '' })}`
    },
  })

  A.action('txFilter', (el) => { S.txFilter = el.value; A.refresh() })
  A.action('fundsRound', (el) => { S.fundsRound = el.value; S.txFilter = 'all'; A.reload() })

  A.action('addTx', () => {
    const f = D.funds
    formDrawer('Add payment', 'A payment from the round account. Attach the receipt afterwards.', [
      ['Date', 'date', D.today, { name: 'date' }],
      ['Description', 'input', null, { name: 'description', required: true }],
      ['Category', 'select', [{ value: '', label: 'Uncategorised' }, ...f.categories.filter((c) => c.id).map((c) => ({ value: String(c.id), label: c.name }))], { name: 'category' }],
      ['Amount (KSh)', 'number', null, { name: 'amount', required: true }],
    ], 'Save', async (v) => {
      if (!v.date) throw new Error('Choose the payment date.')
      await A.api.post('/aip/admin/transactions', { date: v.date, description: v.description, amount: cents(v.amount), category_id: v.category ? Number(v.category) : null, round_id: f.round_id })
      A.reload()
      return 'Payment saved'
    })
  })

  A.action('receiptAdd', (el, d) => formDrawer('Attach receipt', 'PDF, PNG or JPG, up to 20 MB.', [['Receipt', 'file', null, { name: 'file' }]], 'Upload', async (v) => {
    if (!v.file) throw new Error('Choose a file first.')
    const fd = new FormData()
    fd.append('file', v.file)
    await A.api.upload(`/aip/admin/transactions/${d.id}/receipt`, fd)
    A.reload()
    return 'Receipt attached'
  }))
  A.action('receiptGet', (el, d) => A.run(el, () => A.api.download(`/aip/admin/transactions/${d.id}/receipt`, 'receipt')).catch(() => {}))
  A.action('txDelete', (el, d) => {
    if (el.dataset.confirm !== '1') { el.dataset.confirm = '1'; el.textContent = 'Confirm delete'; setTimeout(() => { if (el.isConnected) { el.dataset.confirm = ''; el.textContent = 'Delete' } }, 4000); return }
    A.run(el, () => A.api.del(`/aip/admin/transactions/${d.id}`), `Deleted "${d.desc}"`).then(() => A.reload()).catch(() => {})
  })
  A.action('exportTx', (el) => A.run(el, () => A.api.download(`/aip/admin/transactions.csv${D.funds && D.funds.round_id ? '?round_id=' + D.funds.round_id : ''}`, 'aip-payments.csv')).catch(() => {}))

  /* Budget: one line per category as "Name, amount in KSh, note". Lines left out are archived. */
  A.action('editBudget', () => {
    const f = D.funds
    const cats = f.categories.filter((c) => c.id)
    const text = cats.map((c) => `${c.name}, ${Math.round(c.budget)}${c.note ? ', ' + c.note : ''}`).join('\n')
    formDrawer('Edit budget', 'One line per category: name, budget in KSh, then an optional note. Removing a line archives it; payments keep their category.', [
      ['Budget lines', 'textarea', null, { name: 'lines', value: text, required: true }],
    ], 'Save budget', async (v) => {
      const lines = v.lines.split('\n').map((l) => l.trim()).filter(Boolean)
      const categories = lines.map((l) => {
        const [name, amount, ...note] = l.split(',').map((x) => x.trim())
        const budget = Number(String(amount || '').replace(/[^\d.]/g, ''))
        if (!name || !Number.isFinite(budget)) throw new Error(`Couldn't read "${l}". Write: name, amount, note`)
        const old = cats.find((c) => c.name.toLowerCase() === name.toLowerCase())
        return { id: old ? old.id : null, name, budget: cents(budget), note: note.join(', ') || null }
      })
      await A.api.put(`/aip/admin/budget/${f.round_id}`, { categories })
      A.reload()
      return 'Budget saved'
    })
  })
})()
