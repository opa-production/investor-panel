/* Investor: My holding. Shares, ownership and instruments. GET /aip/investor/holding and /ownership. */
;(() => {
  const A = window.Aip
  const D = A.D
  const { n, kes, pct, date, esc, label } = A.f
  const { stats, panel, table } = A.ui

  A.page('investor', 'holding', {
    title: 'My holding',
    render() {
      const h = D.holding || { holdings: [], rights: [] }
      const price = h.last_price_per_share
      return stats([
          ['Ordinary shares', n(h.shares), 'Registered in your name'],
          ['Ownership, issued', h.shares ? pct(h.pct_issued, 2) : A.f.DASH, 'Of all issued shares'],
          ['Ownership, fully diluted', h.shares ? pct(h.pct_fully_diluted, 2) : A.f.DASH, 'Including the option pool'],
          ['Value at last round price', kes(h.value_at_last_price), price ? `${kes(price)} per share. Not a market value.` : 'Not a market value'],
        ]) +
        `<div class="grid g-21">
          ${A.insights.ownership(D.ownership)}
          ${panel('Your rights in brief', (h.rights || []).length
            ? `<ul class="rows">${h.rights.map((r) => `<li><div class="t" style="font-weight:500">${esc(r)}</div></li>`).join('')}<li><div class="s" style="margin:0">Full terms are in your <a class="link" href="#/i/documents">agreements and the articles</a>.</div></li></ul>`
            : A.ui.empty('No rights listed yet', 'Your rights show here once a holding is recorded.', { icon: 'doc', small: true }))}
        </div>` +
        panel('Investments', table(['Round', 'Instrument', 'Issued', '#Shares', '#Amount', 'Certificate'], (h.holdings || []).map((x) => `<tr><td><strong>${esc(x.round)}</strong></td><td>${label(x.instrument)}</td><td>${date(x.issued_on)}</td><td class="num">${x.shares ? n(x.shares) : 'Converts later'}</td><td class="num">${kes(x.amount)}</td><td>${x.certificate_no ? 'No. ' + esc(x.certificate_no) : A.f.DASH}</td></tr>`),
          ['No investments recorded yet', 'Your shares and notes appear here once the company records them on the register.', { icon: 'money' }]),
        { sub: 'Shares in a private company have no public market and may be hard to sell.' })
    },
  })
})()
