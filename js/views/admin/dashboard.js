/* Admin: Dashboard. GET /aip/admin/dashboard (and /admin/financials for the cash chart). */
;(() => {
  const A = window.Aip
  const D = A.D
  const { kesShort, when, esc, label, pct, n, DASH } = A.f
  const { stats, panel, rows, toolbar, tag } = A.ui
  const I = A.insights

  const ICON = { kyc: 'missing', filing: 'pending', receipts: 'missing', updates: 'in_review', messages: 'new' }
  const actor = (a) => (a.actor_kind === 'admin' ? 'Admin' : a.actor_kind === 'investor' ? 'Investor' : label(a.actor_kind))

  A.page('admin', 'dashboard', {
    title: 'Dashboard',
    render() {
      const d = D.dashboard || { kpis: {}, rounds: [], pipeline_stages: [], attention: [], activity: [], engagement: {} }
      const k = d.kpis
      const e = d.engagement || {}
      const tools = [A.q.can('updates.write') ? '<a class="btn btn-quiet" href="#/a/updates/new">Write update</a>' : '', A.q.can('pipeline.view') ? '<a class="btn btn-primary" href="#/a/pipeline">Open pipeline</a>' : ''].join('')
      return toolbar(tools) +
        stats([
          ['Raised to date', kesShort(k.raised), d.rounds.length ? `Across ${d.rounds.length} round${d.rounds.length === 1 ? '' : 's'}` : 'No rounds yet'],
          ['Investors', n(k.investors), `${n(k.active_on_aip)} signed in in the last 30 days`],
          ['New enquiries', n(k.new_enquiries), 'From the Early Partners form'],
          ['Cash runway', k.runway_months ? k.runway_months.toFixed(1) + ' months' : DASH, D.runway && D.runway.cash ? kesShort(D.runway.cash) + ' in the bank' : 'Waiting for cash figures'],
        ]) +
        `<div class="grid g3">${I.roundsProgress(d.rounds)}${I.pipelineStages(d.pipeline_stages)}${I.cash(D.charts.cash)}</div>
        <div class="grid g-21">
          ${panel('Needs attention', rows(d.attention.map((x) => `<li class="click" data-action="go" data-href="${esc(x.link)}" role="button" tabindex="0"><div><div class="t">${esc(x.text)}</div></div><div class="r">${tag(ICON[x.kind] || 'pending', label(x.kind))}</div></li>`),
            ['All clear', 'KYC to review, filings due, missing receipts, updates awaiting approval and unread messages show here.', { icon: 'check' }]))}
          ${panel('Recent activity', rows(d.activity.slice(0, 8).map((a) => `<li><div><div class="t" style="font-weight:500">${esc(label(a.action))}</div><div class="s">${actor(a)}${a.target_type ? ' &middot; ' + esc(label(a.target_type)) + (a.target_id ? ' #' + a.target_id : '') : ''}</div></div><div class="r small">${when(a.at)}</div></li>`),
            ['No activity yet', 'Changes by admins and investor downloads are logged here.', { icon: 'list' }]), { action: A.q.can('audit.view') ? '<a class="btn btn-quiet" href="#/a/audit">Audit log</a>' : '' })}
        </div>` +
        stats([
          ['Active investors', n(e.active_investors), 'Accepted their invitation'],
          ['Signed in, 30 days', n(e.signed_in_30d), 'At least once'],
          ['Latest update read', e.latest_update_read_rate === null || e.latest_update_read_rate === undefined ? DASH : pct(e.latest_update_read_rate, 0), 'Of active investors'],
          ['Downloads, 30 days', n(e.downloads_30d), 'By investors, watermarked'],
        ])
    },
  })
})()
