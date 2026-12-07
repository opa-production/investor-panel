# Aip API

Every endpoint Aip needs, page by page. The backend design behind it (tables, roles, sign-in) is in [BACKEND.md](BACKEND.md).

- **Base URL:** `https://<opabackend host>/api/v1`
- **Auth:** `Authorization: Bearer <token>` from `/aip/auth/verify-otp`. The token carries `aud: "aip"`.
- **Errors:** `{ "detail": "Message safe to show the user" }` with 400, 401, 403, 404, 409, 422 or 429.
- **Money:** integer KES cents (`amount: 520000000` is KSh 5,200,000). **Dates:** ISO 8601. **Months:** `YYYY-MM`.
- **Lists:** `?page=1&page_size=25`, returning `{ items: [...], total, page, page_size }`.
- **Access column:** `public` (no token), `any` (any signed-in user), `investor`, or the admin Aip roles `owner`, `ir` (investor relations), `finance`, `viewer`. `admin` means any admin role; `owner` always passes.

## 1. Auth

| Method | Path | Access | Body | Returns |
|---|---|---|---|---|
| POST | `/aip/auth/login` | public | `{email, password}` | `{otp_token, channels, expires_in}`. Works for Ardena admins (existing login) and investors. |
| POST | `/aip/auth/verify-otp` | public | `{otp_token, code}` | `{access_token, expires_in, role: "admin" \| "investor", aip_role, user}` |
| POST | `/aip/auth/resend-otp` | public | `{otp_token}` | `{otp_token, channels}` (30-second cooldown, 3 resends at most) |
| GET | `/aip/auth/invitations/{token}` | public | | `{name, email, expires_at}` so the set-password page can greet the investor |
| POST | `/aip/auth/invitations/{token}/accept` | public | `{password}` | `204`. The investor then signs in normally. |
| POST | `/aip/auth/password/forgot` | public | `{email}` | `204` always (investors only; admins reset on the Ardena admin dashboard) |
| POST | `/aip/auth/password/reset` | public | `{token, password}` | `204` |
| POST | `/aip/auth/logout` | any | | `204` |
| POST | `/aip/auth/logout-others` | any | | `204`. Bumps the session version. |
| GET | `/aip/me` | any | | `{role, aip_role, name, email, investor_id?, permissions: [...]}`. The frontend builds the nav from this. |

## 2. Shared

| Method | Path | Access | Notes |
|---|---|---|---|
| GET | `/aip/notifications` | any | `{items, unread}`, newest first. Feeds the bell icon. |
| POST | `/aip/notifications/read` | any | `{ids}` or `{all: true}` |
| GET | `/aip/nav-counts` | any | Investor: `{votes, messages}`. Admin: `{enquiries, kyc, updates, metrics, messages}`. Feeds the coloured counts in the sidebar. |

## 3. Investor endpoints

Every route below takes the investor from the token. None accepts an `investor_id`.

### Overview
| Method | Path | Returns |
|---|---|---|
| GET | `/aip/investor/overview` | `{kpis: {shares, pct_issued, value_at_last_price, invested, revenue: {month, value, prev}, bookings: {month, value, prev}, runway_months, cash}, open_votes: [...], latest_update, upcoming: [...], recent_documents: [...]}` |
| GET | `/aip/investor/charts/revenue-spend?months=6` | `{labels, revenue: [...], spend: [...]}` |
| GET | `/aip/investor/charts/cash?months=6` | `{labels, balance: [...], monthly_burn}` |
| GET | `/aip/investor/charts/bookings?months=6` | `{labels, values}` |
| GET | `/aip/investor/charts/round-spend?round_id=` | `{raised, spent, categories: [{name, spent, budget}]}` |

### My holding
| Method | Path | Returns |
|---|---|---|
| GET | `/aip/investor/holding` | `{shares, pct_issued, pct_fully_diluted, invested, value_at_last_price, holdings: [{round, instrument, amount, shares, certificate_no, issued_on}], rights: [...]}` |
| GET | `/aip/investor/ownership` | `{groups: [{label: "You" \| "Founders" \| "Other Round 1 investors" \| "Other early investors" \| "ESOP pool", shares}]}`. Other investors are always grouped, never named. |

### Documents
| Method | Path | Notes |
|---|---|---|
| GET | `/aip/investor/documents?category=` | Documents shared with all investors plus those shared with this investor. `category` feeds the dropdown filter. |
| GET | `/aip/investor/documents/categories` | Values for the dropdown |
| GET | `/aip/investor/documents/{id}/download` | Watermarked PDF, logged |

### Updates
| Method | Path | Notes |
|---|---|---|
| GET | `/aip/investor/updates` | Published only |
| GET | `/aip/investor/updates/{id}` | Marks it read |

### Company metrics and financials
| Method | Path | Notes |
|---|---|---|
| GET | `/aip/investor/metrics?months=6` | Verified points only: `{months, series: {bookings, active_vehicles, listed_vehicles, gbv, revenue, partners, markets}}` |
| GET | `/aip/investor/financials` | Published statements: `{quarters: [{period, revenue, costs, net, kind, document_id}]}` |

### Use of funds
| Method | Path | Notes |
|---|---|---|
| GET | `/aip/investor/funds?round_id=` | `{raised, spent, remaining, categories: [{name, budget, spent, note, over_by}], monthly: [{month, spent}]}` |
| GET | `/aip/investor/funds/payments?limit=10` | Recent payments with category and whether a receipt is on file. No receipt files for investors. |

### Meetings and votes
| Method | Path | Notes |
|---|---|---|
| GET | `/aip/investor/meetings?from=&to=` | Calendar items for the month shown |
| GET | `/aip/investor/resolutions` | Open and past resolutions, with `my_vote` |
| POST | `/aip/investor/resolutions/{id}/vote` | `{choice: "for" \| "against" \| "abstain"}`. `409` if already voted or closed. |

### Messages
| Method | Path | Notes |
|---|---|---|
| GET | `/aip/investor/threads` | `{items: [{id, subject, with, last_message_at, unread}]}` |
| POST | `/aip/investor/threads` | `{subject, body}`. New conversation. |
| GET | `/aip/investor/threads/{id}` | Messages; marks them read |
| POST | `/aip/investor/threads/{id}/messages` | `{body}` (sent from the icon button in the reply box) |

### Profile and security
| Method | Path | Notes |
|---|---|---|
| GET | `/aip/investor/profile` | Details on the register, KYC status, last sign-in, sessions |
| POST | `/aip/investor/profile/change-requests` | `{field, new_value, reason}`. The orange "Request a change" button. Creates a task for an admin; the register is not changed directly. |
| PUT | `/aip/investor/preferences` | `{email: {updates, documents, votes, messages}}` |
| POST | `/aip/investor/data-requests` | Data protection request to the DPO |

## 4. Admin endpoints

### Dashboard
| Method | Path | Access | Returns |
|---|---|---|---|
| GET | `/aip/admin/dashboard` | admin | `{kpis: {raised, investors, active_on_aip, new_enquiries, runway_months}, rounds: [...], pipeline_stages: [...], attention: [...], activity: [...], engagement: {...}}` |

### Enquiry pipeline
| Method | Path | Access | Notes |
|---|---|---|---|
| GET | `/aip/admin/enquiries?stage=&owner=` | ir | |
| PATCH | `/aip/admin/enquiries/{id}` | ir | `{stage?, owner_admin_id?, note?}` |
| POST | `/aip/admin/enquiries/{id}/convert` | ir | Creates the investor and sends the invitation |
| POST | `/aip/public/enquiries` | public | Early Partners form on corp.ardena.co.ke. Rate limited, with a honeypot field. |

### Investors
| Method | Path | Access | Notes |
|---|---|---|---|
| GET | `/aip/admin/investors?status=&type=&round=&q=` | admin | |
| POST | `/aip/admin/investors` | ir | `{name, email, phone, country, type}`, then sends the invitation |
| GET | `/aip/admin/investors/{id}` | admin | Profile, holdings, KYC, activity, messages |
| PATCH | `/aip/admin/investors/{id}` | ir | Includes the status (suspend or reactivate) |
| POST | `/aip/admin/investors/{id}/invite` | ir | Resend the invitation |
| GET | `/aip/admin/investors/charts` | admin | `{by_type: [...], by_round: [...]}` |
| GET | `/aip/admin/change-requests` | ir | From the investor "Request a change" form |
| PATCH | `/aip/admin/change-requests/{id}` | owner | `{status: "approved" \| "rejected", note}` |

### Rounds and cap table
| Method | Path | Access | Notes |
|---|---|---|---|
| GET | `/aip/admin/rounds` | admin | |
| POST | `/aip/admin/rounds` | owner | |
| PATCH | `/aip/admin/rounds/{id}` | owner | |
| POST | `/aip/admin/rounds/{id}/holdings` | owner | `{investor_id, amount, shares?, certificate_no, issued_on}` |
| GET | `/aip/admin/cap-table` | admin | `{total_issued, fully_diluted, rows: [{name, kind, shares, pct}]}` |
| GET | `/aip/admin/cap-table.csv` | owner | |

### Company register

The company's BRS details, the shareholders registered at incorporation, directors and BOF1 beneficial owners. A shareholder linked to an Aip investor account (`investor_id`) sees these shares in their holding and votes with them.

| Method | Path | Who | Notes |
|---|---|---|---|
| GET | `/aip/admin/company` | admin | `{company: {company_name, registration_number, incorporated_on, registered_office, kra_pin, nominal_value, authorised_shares, registered_shares, cr12_date, bof1_filed_on}, shareholders: [...], summary: {registered_shares, on_register, difference, esop_pool, total_issued, fully_diluted, directors, beneficial_owners, bo_threshold_pct}}`. ID numbers, contact details and KRA PINs only for Owner and Investor relations. |
| PUT | `/aip/admin/company` | owner | Any of the company fields. `nominal_value` in cents. Returns the register. |
| POST | `/aip/admin/shareholders` | owner | `{name, kind: founder\|investor\|esop_pool, shares}` or `{..., pct}` (percentage of `registered_shares`), plus `holder_type, share_class, certificate_no, registered_on, is_director, email, phone, id_number, kra_pin, nationality, address, bo_shares_pct, bo_voting_pct, bo_appoints_directors, bo_significant_influence, investor_id, note`. Returns the register. |
| PATCH | `/aip/admin/shareholders/{id}` | owner | Same fields. Returns the register. |
| DELETE | `/aip/admin/shareholders/{id}` | owner | Returns the register. |
| POST | `/aip/admin/shareholders/{id}/invite` | owner | Links the Aip account with the shareholder's email, or creates one and sends the invitation. 409 for an Ardena admin email. Returns the register and `action: linked\|invited`. |

A beneficial owner holds 10% or more of the shares or votes (BOF1 percentages default to the shareholding), can appoint or remove a director, or has significant influence.

### KYC and filings
| Method | Path | Access | Notes |
|---|---|---|---|
| GET | `/aip/admin/kyc?status=` | ir, owner | Not available to `viewer` |
| PATCH | `/aip/admin/kyc/{check_id}` | ir, owner | `{status, note}` |
| POST | `/aip/admin/kyc/{check_id}/file` | ir, owner | multipart |
| GET | `/aip/admin/filings` | admin | |
| POST, PATCH | `/aip/admin/filings`, `/aip/admin/filings/{id}` | owner | |

### Updates
| Method | Path | Access | Notes |
|---|---|---|---|
| GET | `/aip/admin/updates` | admin | Includes the read rate |
| POST | `/aip/admin/updates` | ir, finance | Draft |
| PATCH | `/aip/admin/updates/{id}` | ir, finance | Save draft |
| POST | `/aip/admin/updates/{id}/submit` | ir, finance | Sends it for approval |
| POST | `/aip/admin/updates/{id}/publish` | owner | Notifies investors |
| GET | `/aip/admin/updates/{id}/reads` | admin | Who has read it |

### Metrics
| Method | Path | Access | Notes |
|---|---|---|---|
| GET | `/aip/admin/metrics?months=12` | admin | Includes unverified points |
| PUT | `/aip/admin/metrics/{metric}/{month}` | finance | `{value, source}` |
| POST | `/aip/admin/metrics/{month}/verify` | finance, owner | Makes the month visible to investors |
| POST | `/aip/admin/metrics/{month}/recompute` | finance | Re-runs the pull from platform data |

### Use of funds
| Method | Path | Access | Notes |
|---|---|---|---|
| GET | `/aip/admin/funds?round_id=` | admin | Same figures as the investor view, plus receipt status |
| GET | `/aip/admin/transactions?round_id=&category_id=&missing_receipt=true` | admin | `category_id` and `missing_receipt` feed the dropdown filter |
| POST | `/aip/admin/transactions` | finance | `{date, description, amount, category_id, round_id}` |
| PATCH, DELETE | `/aip/admin/transactions/{id}` | finance | Delete is soft and audited |
| POST | `/aip/admin/transactions/{id}/receipt` | finance | multipart |
| PUT | `/aip/admin/budget/{round_id}` | owner | `{categories: [{id?, name, budget, note}]}` |
| POST | `/aip/admin/transactions/sync` | finance | Pull from the accounting system (later) |
| GET | `/aip/admin/transactions.csv` | finance, owner | |

### Financials
| Method | Path | Access | Notes |
|---|---|---|---|
| GET | `/aip/admin/financials` | admin | |
| POST | `/aip/admin/statements` | finance | multipart PDF plus figures |
| POST | `/aip/admin/statements/{id}/publish` | owner | |
| PUT | `/aip/admin/cash/{month}` | finance | `{balance, monthly_burn}` |

### Documents
| Method | Path | Access | Notes |
|---|---|---|---|
| GET | `/aip/admin/documents?category=` | admin | |
| POST | `/aip/admin/documents` | ir, finance | multipart: `file, name, category, scope ("all" or investor_id)` |
| POST | `/aip/admin/documents/{id}/versions` | ir, finance | New version; the old one is kept |
| DELETE | `/aip/admin/documents/{id}` | owner | Soft delete |
| GET | `/aip/admin/documents/{id}/downloads` | admin | Download log |

### Meetings and votes
| Method | Path | Access | Notes |
|---|---|---|---|
| GET | `/aip/admin/meetings?from=&to=` | admin | |
| POST, PATCH | `/aip/admin/meetings`, `/aip/admin/meetings/{id}` | ir | |
| POST | `/aip/admin/meetings/{id}/notice` | owner | Sends the notice to investors |
| POST | `/aip/admin/resolutions` | owner | `{title, body, kind, opens_at, closes_at, meeting_id?}` |
| GET | `/aip/admin/resolutions/{id}` | admin | Tally by shares: `{for, against, abstain, not_voted, votes: [...]}` |
| POST | `/aip/admin/resolutions/{id}/close` | owner | |

### Messages
| Method | Path | Access | Notes |
|---|---|---|---|
| GET | `/aip/admin/threads?unread=true` | ir | |
| GET | `/aip/admin/threads/{id}` | ir | |
| POST | `/aip/admin/threads/{id}/messages` | ir | `{body}` |
| POST | `/aip/admin/threads` | ir | `{investor_id, subject, body}` |
| POST | `/aip/admin/broadcasts` | owner | `{subject, body, audience: "all" \| round_id}`. Sent as an email and a thread. |

### Team, audit and settings
| Method | Path | Access | Notes |
|---|---|---|---|
| GET | `/aip/admin/team` | admin | Ardena admins (read from `admins`) with `ardena_role`, `aip_role`, `overridden`, `last_active` |
| PUT | `/aip/admin/team/{admin_id}` | owner | `{aip_role}` sets the override; `{aip_role: null}` returns to the default |
| GET | `/aip/admin/audit?actor=&action=&from=&to=` | owner, viewer | |
| GET | `/aip/admin/audit.csv` | owner | |
| GET | `/aip/admin/settings` | admin | |
| PUT | `/aip/admin/settings` | owner | `{company_name, reply_target_days, update_day, watermark_downloads}` |

## 5. Page to endpoint map

| Aip page | Calls |
|---|---|
| Sign in | `auth/login`, `auth/verify-otp`, `auth/resend-otp`, then `me` |
| Top bar | `notifications`, `nav-counts` |
| Investor overview | `investor/overview`, `investor/charts/*` |
| My holding | `investor/holding`, `investor/ownership` |
| Documents | `investor/documents`, `.../categories`, `.../download` |
| Updates | `investor/updates`, `investor/updates/{id}` |
| Company metrics | `investor/metrics` |
| Use of funds | `investor/funds`, `investor/funds/payments` |
| Financials | `investor/financials`, `investor/charts/revenue-spend` |
| Meetings and votes | `investor/meetings`, `investor/resolutions`, `.../vote` |
| Messages | `investor/threads`, `.../{id}`, `.../messages` |
| Profile and security | `investor/profile`, `.../change-requests`, `investor/preferences`, `auth/logout-others` |
| Admin dashboard | `admin/dashboard` |
| Enquiry pipeline | `admin/enquiries` |
| Investors | `admin/investors`, `admin/investors/charts`, `admin/change-requests` |
| Company register | `admin/company`, `admin/shareholders` |
| Rounds and cap table | `admin/rounds`, `admin/cap-table` |
| KYC and filings | `admin/kyc`, `admin/filings` |
| Updates (admin) | `admin/updates` and its actions |
| Metrics (admin) | `admin/metrics` and its actions |
| Use of funds (admin) | `admin/funds`, `admin/transactions`, `admin/budget` |
| Financials (admin) | `admin/financials`, `admin/statements`, `admin/cash` |
| Documents (admin) | `admin/documents` |
| Meetings and votes (admin) | `admin/meetings`, `admin/resolutions` |
| Messages (admin) | `admin/threads`, `admin/broadcasts` |
| Team and roles | `admin/team` |
| Audit log | `admin/audit` |
| Portal settings | `admin/settings` |
