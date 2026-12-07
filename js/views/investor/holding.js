/* Investor: My holding. Shares, instruments and ownership. */
;(() => {
  const A = window.Aip
  const D = A.D
  const { n, kes, pct, date } = A.f
  const { sum, me, round, totalIssued, fullyDiluted } = A.q
  const { stats, panel, ph, table, tag } = A.ui

  A.page('investor', 'holding', {
    title: 'My holding',
    render() {
      const i = me()
      const shares = sum(i.holdings, (h) => h.shares)
      return ph('My holding', 'Your shares and instruments in Ardena Platforms Africa Ltd, as recorded in the register of members.', '<button class="btn btn-quiet" data-action="download" data-name="Holding statement">Download holding statement</button>') +
        stats([
          ['Ordinary shares', n(shares), 'Registered in your name'],
          ['Ownership, issued', pct(shares / totalIssued(), 2), `of ${n(totalIssued())} issued shares`],
          ['Ownership, fully diluted', pct(shares / fullyDiluted(), 2), 'Including the option pool'],
          ['Last round price', 'KSh ' + D.company.lastPricePerShare, D.rounds[0].name],
        ]) +
        panel('Investments', table(['Round', 'Instrument', 'Date', '#Shares', '#Amount', '#Price', 'Certificate'], i.holdings.map((h) => {
          const r = round(h.round)
          return `<tr><td><strong>${r.name}</strong></td><td>${r.instrument}</td><td>${date(h.date)}</td><td class="num">${h.shares ? n(h.shares) : 'Converts later'}</td><td class="num">${kes(h.amount)}</td><td class="num">${r.price ? 'KSh ' + r.price : '-'}</td><td>${tag(i.certificate)}</td></tr>`
        }))) +
        `<div class="grid g2">
          ${panel('Company share capital', table(['Holder group', 'Class', '#Shares', '#Fully diluted'], D.capTable.map((c) => `<tr><td>${c.holder}</td><td>${c.klass}</td><td class="num">${n(c.shares)}</td><td class="num">${pct(c.shares / fullyDiluted())}</td></tr>`)), { sub: 'Summary only. Other investors&rsquo; individual holdings are private.' })}
          ${panel('Your rights in brief', `<dl class="spec"><div><dt>Information</dt><dd>Monthly updates, quarterly accounts, annual audited accounts</dd></div><div><dt>Voting</dt><dd>One vote per ordinary share</dd></div><div><dt>Pre-emption</dt><dd>Right to take part in new share issues</dd></div><div><dt>Transfers</dt><dd>Subject to the articles and shareholders agreement</dd></div><div><dt>Governing documents</dt><dd><a class="link" href="#/i/documents">Shareholders agreement and articles</a></dd></div></dl>`)}
        </div>
        <p class="small mt-2">Values at the last round price are for information only. Shares in a private company have no public market and may be hard to sell.</p>`
    },
  })
})()
