/* Investor: Use of funds. KPIs, budget against actual, where the money went, then each payment. */
;(() => {
  const A = window.Aip
  const D = A.D
  const { kes, kesShort, pct, date } = A.f
  const { sum } = A.q
  const { stats, panel } = A.ui
  const I = A.insights

  A.page('investor', 'funds', {
    title: 'Use of funds',
    render() {
      const spent = sum(D.budget.categories, (c) => c.actual)
      const over = D.budget.categories.filter((c) => c.actual > c.planned)
      return stats([
          ['Raised in Round 1', kes(D.budget.total), 'Closed 31 March 2027'],
          ['Spent to date', kes(spent), pct(spent / D.budget.total, 0) + ' of the round'],
          ['Remaining', kes(D.budget.total - spent), 'Held in a separate account'],
          ['Over plan', over.length ? `${over.length} categor${over.length > 1 ? 'ies' : 'y'}` : 'None', over.length ? over.map((c) => c.name).join(', ') : 'All within budget'],
        ]) +
        `<div class="grid g-21">${I.budgetBars()}${I.spendParts('Share of spending')}</div>
        <div class="grid g2">
          ${I.roundSpend()}
          ${panel('Recent payments', `<ul class="rows">${D.transactions.slice(0, 6).map((t) => `<li><div><div class="t">${t.desc}</div><div class="s">${t.category} &middot; ${date(t.date)}</div></div><div class="r"><strong>${kesShort(t.amount)}</strong><div class="small">${t.receipt ? 'Receipt on file' : 'Receipt pending'}</div></div></li>`).join('')}</ul>`, { sub: 'Every payment from the round account, with its receipt' })}
        </div>`
    },
  })
})()
