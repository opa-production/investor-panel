/* Admin: Use of funds. Budget against actual and tagged transactions. */
;(() => {
  const A = window.Aip
  const D = A.D
  const S = A.S
  const { kes, kesShort, pct, date } = A.f
  const { round, sum } = A.q
  const { stats, toolbar, panel, table, tag, formDrawer } = A.ui

  A.page('admin', 'funds', {
    title: 'Use of funds',
    render() {
      const f = S.txFilter
      const tx = D.transactions.filter((t) => f === 'All' || t.category === f || (f === 'Missing receipts' && !t.receipt))
      const filter = `<div class="filter">${A.ctl.select({ id: 'txf', options: [{ value: 'All', label: 'All transactions' }, 'Missing receipts', ...D.budget.categories.map((c) => c.name)], value: f, change: 'txFilter', label: 'Filter transactions' })}</div>`
      const spent = sum(D.budget.categories, (c) => c.actual)
      const missing = D.transactions.filter((t) => !t.receipt)
      return toolbar('<button class="btn btn-quiet" data-action="toast" data-msg="Synced 0 new transactions from accounting">Sync from accounting</button><button class="btn btn-quiet" data-action="toast" data-msg="Budget edits need board approval">Edit budget</button><button class="btn btn-primary" data-action="addTx">Add transaction</button>') +
        stats([
          ['Raised in ' + round(D.budget.round).name.replace('Early Partners ', ''), kesShort(D.budget.total), 'Board-approved budget'],
          ['Spent to date', kesShort(spent), pct(spent / D.budget.total, 0) + ' of the round'],
          ['Remaining', kesShort(D.budget.total - spent), 'Separate account'],
          ['Receipts missing', String(missing.length), missing.length ? kes(sum(missing, (t) => t.amount)) + ' unsupported' : 'All supported'],
        ]) +
        `<div class="grid g-21">${A.insights.budgetBars()}${A.insights.spendParts('Share of spending')}</div>` +
        `<div class="grid g2">${A.insights.roundSpend()}${A.insights.cash()}</div>
          ${panel('Transactions', table(['Date', 'Description', 'Category', '#Amount', 'Receipt', 'Approved by'], tx.map((t) => `<tr><td>${date(t.date)}</td><td><strong>${t.desc}</strong></td><td>${t.category}</td><td class="num">${kes(t.amount)}</td><td>${tag(t.receipt ? 'Received' : 'Missing')}</td><td>${t.approvedBy}</td></tr>`)), { sub: `${tx.length} shown`, action: filter })}`
    },
  })

  A.action('txFilter', (el) => { S.txFilter = el.value; A.refresh() })
  A.action('addTx', () => formDrawer('Add transaction', 'Usually synced from accounting. Add by hand only for corrections.', [
    ['Date', 'date', D.today],
    ['Description', 'input'],
    ['Category', 'select', D.budget.categories.map((c) => c.name)],
    ['Amount (KSh)', 'input'],
    ['Approved by', 'select', ['Finance', 'CEO', 'COO']],
    ['Receipt', 'file'],
  ], 'Save', 'Transaction saved'))
})()
