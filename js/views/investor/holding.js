/* Investor: My holding. Shares, ownership and instruments. */
;(() => {
  const A = window.Aip
  const D = A.D
  const { n, kes, pct, date, DASH } = A.f
  const { sum, me, round, totalIssued, fullyDiluted } = A.q
  const { stats, panel, table, tag, toolbar } = A.ui

  A.page('investor', 'holding', {
    title: 'My holding',
    render() {
      const i = me()
      const shares = sum(i.holdings, (h) => h.shares)
      const price = D.company.lastPricePerShare
      return toolbar(i.holdings.length ? '<button class="btn btn-quiet" data-action="download" data-name="Holding statement">Download statement</button>' : '') +
        stats([
          ['Ordinary shares', n(shares), 'Registered in your name'],
          ['Ownership, issued', totalIssued() ? pct(shares / totalIssued(), 2) : DASH, totalIssued() ? `of ${n(totalIssued())} issued shares` : ''],
          ['Ownership, fully diluted', fullyDiluted() ? pct(shares / fullyDiluted(), 2) : DASH, 'Including the option pool'],
          ['Value at last round price', price ? kes(shares * price) : DASH, price ? `KSh ${price} per share. Not a market value.` : 'Not a market value'],
        ]) +
        `<div class="grid g-21">
          ${A.insights.ownership()}
          ${panel('Your rights in brief', `<dl class="spec"><div><dt>Information</dt><dd>Monthly updates, quarterly and audited accounts</dd></div><div><dt>Voting</dt><dd>One vote per ordinary share</dd></div><div><dt>Pre-emption</dt><dd>Right to join new share issues</dd></div><div><dt>Transfers</dt><dd>Under the articles and shareholders agreement</dd></div><div><dt>Documents</dt><dd><a class="link" href="#/i/documents">Agreements and articles</a></dd></div></dl>`)}
        </div>` +
        panel('Investments', table(['Round', 'Instrument', 'Date', '#Shares', '#Amount', '#Price', 'Certificate'], i.holdings.map((h) => {
          const r = round(h.round) || {}
          return `<tr><td><strong>${r.name || '-'}</strong></td><td>${r.instrument || '-'}</td><td>${date(h.date)}</td><td class="num">${h.shares ? n(h.shares) : 'Converts later'}</td><td class="num">${kes(h.amount)}</td><td class="num">${r.price ? 'KSh ' + r.price : '-'}</td><td>${tag(i.certificate)}</td></tr>`
        }), ['No investments recorded yet', 'Your shares and notes appear here once the company records them on the register.', { icon: 'money' }]),
        { sub: 'Shares in a private company have no public market and may be hard to sell.' })
    },
  })
})()
