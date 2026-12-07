/* Investor: My holding. Shares, ownership and instruments. */
;(() => {
  const A = window.Aip
  const D = A.D
  const { n, kes, pct, date } = A.f
  const { sum, me, round, totalIssued, fullyDiluted } = A.q
  const { stats, panel, table, tag, toolbar } = A.ui

  A.page('investor', 'holding', {
    title: 'My holding',
    render() {
      const i = me()
      const shares = sum(i.holdings, (h) => h.shares)
      return toolbar('<button class="btn btn-quiet" data-action="download" data-name="Holding statement">Download statement</button>') +
        stats([
          ['Ordinary shares', n(shares), 'Registered in your name'],
          ['Ownership, issued', pct(shares / totalIssued(), 2), `of ${n(totalIssued())} issued shares`],
          ['Ownership, fully diluted', pct(shares / fullyDiluted(), 2), 'Including the option pool'],
          ['Value at last round price', kes(shares * D.company.lastPricePerShare), `KSh ${D.company.lastPricePerShare} per share. Not a market value.`],
        ]) +
        `<div class="grid g-21">
          ${A.insights.ownership()}
          ${panel('Your rights in brief', `<dl class="spec"><div><dt>Information</dt><dd>Monthly updates, quarterly and audited accounts</dd></div><div><dt>Voting</dt><dd>One vote per ordinary share</dd></div><div><dt>Pre-emption</dt><dd>Right to join new share issues</dd></div><div><dt>Transfers</dt><dd>Under the articles and shareholders agreement</dd></div><div><dt>Documents</dt><dd><a class="link" href="#/i/documents">Agreements and articles</a></dd></div></dl>`)}
        </div>` +
        panel('Investments', table(['Round', 'Instrument', 'Date', '#Shares', '#Amount', '#Price', 'Certificate'], i.holdings.map((h) => {
          const r = round(h.round)
          return `<tr><td><strong>${r.name}</strong></td><td>${r.instrument}</td><td>${date(h.date)}</td><td class="num">${h.shares ? n(h.shares) : 'Converts later'}</td><td class="num">${kes(h.amount)}</td><td class="num">${r.price ? 'KSh ' + r.price : '-'}</td><td>${tag(i.certificate)}</td></tr>`
        })), { sub: 'Shares in a private company have no public market and may be hard to sell.' })
    },
  })
})()
