/* Admin: Use of funds. Budget against actual and tagged transactions. */
;(() => {
  const A = window.Aip
  const D = A.D
  const S = A.S
  const { kes, date } = A.f
  const { round } = A.q
  const { ph, panel, table, tag, formDrawer } = A.ui

  A.page('admin', 'funds', {
    title: 'Use of funds',
    render() {
      const f = S.txFilter
      const tx = D.transactions.filter((t) => f === 'All' || t.category === f || (f === 'Missing receipts' && !t.receipt))
      const filters = ['All', 'Missing receipts', ...D.budget.categories.map((c) => c.name)].map((c) => `<button class="btn ${c === f ? 'btn-line' : 'btn-quiet'}" data-action="txFilter" data-cat="${c}" aria-pressed="${c === f}">${c}</button>`).join('')
      return ph('Use of funds', `Spending from the ${round(D.budget.round).name} account, tagged to the board-approved budget.`, '<button class="btn btn-quiet" data-action="toast" data-msg="Synced 0 new transactions from accounting">Sync from accounting</button><button class="btn btn-primary" data-action="addTx">Add transaction</button>') +
        `<div class="grid g-12">
          ${panel('Budget against actual', A.charts.budget(), { action: '<button class="btn btn-quiet" data-action="toast" data-msg="Budget edits need board approval">Edit budget</button>' })}
          ${panel('Transactions', `<div class="panel-body" style="padding-bottom:0"><div class="filters">${filters}</div></div>` +
            table(['Date', 'Description', 'Category', '#Amount', 'Receipt', 'Approved by'], tx.map((t) => `<tr><td>${date(t.date)}</td><td><strong>${t.desc}</strong></td><td>${t.category}</td><td class="num">${kes(t.amount)}</td><td>${tag(t.receipt ? 'Received' : 'Missing')}</td><td>${t.approvedBy}</td></tr>`)))}
        </div>`
    },
  })

  A.action('txFilter', (el, d) => { S.txFilter = d.cat; A.refresh() })
  A.action('addTx', () => formDrawer('Add transaction', 'Usually synced from accounting. Add by hand only for corrections.', [
    ['Date', 'date', D.today],
    ['Description', 'input'],
    ['Category', 'select', D.budget.categories.map((c) => c.name)],
    ['Amount (KSh)', 'input'],
    ['Approved by', 'select', ['Finance', 'CEO', 'COO']],
    ['Receipt', 'file'],
  ], 'Save', 'Transaction saved'))
})()
