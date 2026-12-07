# Aip backend changes

What has to change in **opabackend** (FastAPI, SQLAlchemy async, Alembic, PyJWT) so Aip at `https://aip.ardena.co.ke` runs on real data. The endpoint contract is in [API.md](API.md).

Aip lives inside opabackend as a new module. It is not a separate service: it reuses the existing database, the `admins` table, admin sign-in with a code, email, SMS, Supabase storage and logging.

## 1. Principles

- **One sign-in form, the account decides the role.** No investor/admin toggle. The backend looks the email up in `admins` first, then in `aip_investors`, and returns the role in the session.
- **Admins use their existing Ardena admin login.** Same email, same password, same `admin_login_otps` code flow, same verified phone. Aip never stores admin passwords and has no admin sign-up.
- **Investors are invitation only.** An admin creates the investor record; the investor sets a password from the invitation link.
- **Every money figure is stored in integer KES cents** (`BigInteger`), never floats.
- **Investors only ever see their own records** plus content published to all investors. Every investor query is filtered by `investor_id` from the token, never from the request.
- **Everything an admin changes, and every document an investor downloads, is written to `aip_audit_log`.**

## 2. Module layout

```
app/aip/
  __init__.py
  deps.py            get_aip_principal, require_aip_admin(*roles), require_aip_investor
  auth.py            /aip/auth/*  (login, verify-otp, resend-otp, invitation, password reset, me)
  investor/          routers investors call: overview, holding, documents, updates, metrics,
                     funds, financials, meetings, messages, profile, notifications
  admin/             routers admins call: dashboard, pipeline, investors, rounds, compliance,
                     updates, metrics, funds, financials, documents, meetings, messages,
                     team, audit, settings
  services/
    access.py        Ardena role -> Aip role mapping and overrides
    captable.py      share counts, ownership, fully diluted, valuation at last price
    insights.py      the chart series (revenue vs spend, cash, bookings, budget vs actual)
    documents.py     upload, signed URLs, PDF watermarking
    notify.py        email + in-app notifications for updates, votes, documents, messages
    audit.py         write aip_audit_log rows
app/models/aip.py    all Aip tables (section 5)
app/schemas/aip.py   Pydantic request and response models
```

Register in `app/main.py` next to the admin routers:

```python
app.include_router(aip_auth.router,     prefix="/api/v1", tags=["Aip Auth"])
app.include_router(aip_investor.router, prefix="/api/v1", tags=["Aip Investor"])
app.include_router(aip_admin.router,    prefix="/api/v1", tags=["Aip Admin"])
```

## 3. Sign-in

### 3.1 Flow

1. `POST /api/v1/aip/auth/login` with `{email, password}`.
   - If the email is in `admins`: run the **existing** checks (`is_active`, `verify_password`), then check the admin has Aip access (section 4). Then call the existing `issue_login_challenge(db, background_tasks, admin=admin, ...)`. The code goes by SMS to the verified phone and by email, exactly as on the Ardena admin dashboard.
   - Otherwise, if the email is in `aip_investors` with a password set and status `active`: issue an investor challenge (section 3.3). The code goes by email, and by SMS if the investor has a verified phone.
   - Otherwise return `401 Incorrect email or password`. Use the same message and roughly the same timing for every failure, so the endpoint does not reveal which emails exist or whether they are admins.
2. The response is `{otp_token, channels: ["email", "sms"], expires_in: 300}`. **It does not include the role.**
3. `POST /api/v1/aip/auth/verify-otp` with `{otp_token, code}` returns the session:

```json
{ "access_token": "...", "token_type": "bearer", "expires_in": 28800,
  "role": "admin", "aip_role": "investor_relations",
  "user": { "id": 12, "name": "Kelvin Mukaria", "email": "kelvin@ardena.co.ke" } }
```

The frontend sends `role` to `#/a/...` or `#/i/...`. The UI then trusts only what the API returns for that token.

### 3.2 Tokens

- Admin token: `create_access_token({"sub": str(admin.id), "role": "admin", "aud": "aip"})`.
- Investor token: `create_access_token({"sub": str(investor.id), "role": "aip_investor", "aud": "aip"})`.
- **Expiry: 8 hours** (`AIP_ACCESS_TOKEN_EXPIRE_MINUTES = 480`). Do not reuse the 30-day `ACCESS_TOKEN_EXPIRE_MINUTES`; investor financial data needs a shorter session.
- The `aud: "aip"` claim stops an Aip token being used on the main admin dashboard. Ardena admin tokens have no `aud`, so `get_aip_principal` rejects them. The two sessions are separate even though the login is shared.
- Add `aip_session_version` to both `admins` (or a side table) and `aip_investors`, and include it in the token. Bump it to sign everyone out ("Sign out others", access removed, password changed).

### 3.3 Investor challenge

Copy the shape of `AdminLoginOtp` into `aip_investor_login_otps`:

- `otp_token_hash`, `code_hash` (use `hash_secret` from `app/services/admin_otp.py`), `investor_id`, `expires_at` (5 minutes), `attempts` (max 5), `resends` (max 3, 30-second cooldown), `ip`, `user_agent`, `consumed_at`.
- Reuse `generate_code`, `mask_email`, `mask_phone` and `request_fingerprint` from `admin_otp.py`. Move them to `app/services/otp_common.py` if you prefer not to import from an admin module.
- Add `send_aip_login_otp_email` to `app/services/email_welcome.py`, with Aip branding and the subject "Your Aip sign-in code".

### 3.4 Dependencies (`app/aip/deps.py`)

```python
async def get_aip_principal(token = Depends(oauth2_scheme), db = Depends(get_db)) -> AipPrincipal:
    payload = decode(token)                     # existing helper in app/auth.py
    if payload.get("aud") != "aip": raise 401
    if payload["role"] == "admin":
        admin = await db.get(Admin, int(payload["sub"]))
        if not admin or not admin.is_active: raise 401
        aip_role = await access.aip_role_for(db, admin)     # section 4
        if aip_role == "none": raise 403 "No Aip access"
        return AipPrincipal(kind="admin", id=admin.id, aip_role=aip_role, name=admin.full_name)
    if payload["role"] == "aip_investor":
        inv = await db.get(AipInvestor, int(payload["sub"]))
        if not inv or inv.status != "active": raise 401
        return AipPrincipal(kind="investor", id=inv.id, investor_id=inv.id, name=inv.name)
    raise 401

def require_aip_admin(*roles): ...   # 403 unless kind == admin and aip_role in roles (owner always passes)
def require_aip_investor(): ...      # 403 unless kind == investor
```

Check the admin on every request, so that disabling an Ardena admin account removes Aip access straight away.

## 4. Admin access (Ardena role to Aip role)

| Ardena `admins.role` | Default Aip role | Can do in Aip |
|---|---|---|
| `super_admin`, `general_admin` | `owner` | Everything, including access overrides, cap table, publishing, approving spend |
| `manager` | `investor_relations` | Pipeline, investors, updates (draft), messages, meetings, votes, documents |
| `finance` | `finance` | Funds, transactions, budget, financials, metrics, documents |
| `customer_service` | `none` | Cannot sign in to Aip |
| (override only) | `viewer` | Read only, no KYC files |

- New table `aip_admin_access (admin_id PK FK admins.id, aip_role, granted_by, granted_at)`. A row overrides the default. Only `owner` can write it (`PUT /aip/admin/team/{admin_id}`).
- Publishing an update or a statement needs `owner`. A `finance` or `investor_relations` admin submits it for approval.
- Admin accounts are still created, disabled and deleted only in the Ardena admin dashboard (`app/admin/admins.py`). Aip only reads them.

## 5. Database tables (one Alembic migration)

All tables are prefixed `aip_`. Money is `BigInteger` cents; dates are `Date`; timestamps are `DateTime(timezone=True)`.

| Table | Key columns |
|---|---|
| `aip_investors` | id, name, email (unique, lowercased), phone, phone_verified_at, country, type (individual, company, fund, angel), status (invited, active, suspended, exited), hashed_password (nullable until the invitation is accepted), kyc_status, owner_admin_id, session_version, last_login_at, created_at |
| `aip_investor_login_otps` | as in section 3.3 |
| `aip_invitations` | id, investor_id, token_hash, expires_at (7 days), accepted_at, sent_by |
| `aip_password_resets` | id, investor_id, token_hash, expires_at (1 hour), used_at |
| `aip_rounds` | id, name, instrument (ordinary, preference, convertible_note, safe), status (open, closed), target, raised, price_per_share, pre_money, opened_on, closed_on, terms_document_id |
| `aip_holdings` | id, investor_id, round_id, amount, shares (nullable for notes), certificate_no, issued_on, status |
| `aip_shareholders` | id, name, kind (founder, esop_pool, investor), shares. Gives the full cap table, including founders and the ESOP pool, not just Aip investors |
| `aip_enquiries` | id, name, email, phone, organisation, investor_type, amount_band, message, source (early_partners_form), stage (new, contacted, due_diligence, documents_sent, funds_received, declined), owner_admin_id, investor_id (set on conversion), created_at |
| `aip_kyc_checks` | id, investor_id, check (id, proof_of_address, source_of_funds, pep_sanctions), status, file_document_id, reviewed_by, reviewed_at |
| `aip_filings` | id, title (for example "Return of allotment"), authority, due_on, status, filed_on, document_id |
| `aip_updates` | id, period (month), title, summary, body_json (sections), status (draft, in_review, published), author_admin_id, approved_by, published_at |
| `aip_update_reads` | update_id, investor_id, read_at (PK update_id + investor_id) |
| `aip_metric_points` | id, metric (bookings, active_vehicles, listed_vehicles, gbv, revenue, partners, markets), month, value, verified_by, verified_at, source. **Pull these from the platform tables** (section 7) |
| `aip_budget_categories` | id, round_id, name, budget, note, sort_order |
| `aip_transactions` | id, round_id, category_id, date, description, amount, receipt_document_id, approved_by_admin_id, source (manual, accounting_sync), external_ref |
| `aip_cash_balances` | month, balance, monthly_burn |
| `aip_statements` | id, period (quarter), kind (management, audited), revenue, cost_of_sales, operating_costs, net, document_id, status, published_at |
| `aip_documents` | id, name, category, storage_path, size_bytes, version, scope (all or investor), investor_id (nullable), uploaded_by, created_at |
| `aip_document_downloads` | id, document_id, investor_id or admin_id, at, ip |
| `aip_meetings` | id, title, kind (agm, egm, investor_call), starts_at, location, join_url, notice_document_id, minutes_document_id |
| `aip_resolutions` | id, meeting_id (nullable), title, body, kind (ordinary, special), opens_at, closes_at, status (open, passed, failed) |
| `aip_votes` | resolution_id, investor_id, choice (for, against, abstain), shares_at_vote, voted_at (PK resolution_id + investor_id) |
| `aip_threads` | id, investor_id, subject, created_at, last_message_at |
| `aip_messages` | id, thread_id, from_admin_id or from_investor_id, body, created_at, read_by_investor_at, read_by_admin_at |
| `aip_notifications` | id, recipient_kind, recipient_id, kind, text, link, created_at, read_at |
| `aip_admin_access` | section 4 |
| `aip_settings` | key, value_json (company name, reply target, update day, watermark on/off) |
| `aip_audit_log` | id, actor_kind, actor_id, action, target_type, target_id, detail_json, ip, at. Insert only; no update or delete endpoint |

Indexes: `aip_holdings(investor_id)`, `aip_documents(scope, investor_id)`, `aip_messages(thread_id, created_at)`, `aip_notifications(recipient_kind, recipient_id, read_at)`, `aip_metric_points(metric, month)` unique, `aip_audit_log(at)`.

## 6. Files and documents

- New private Supabase bucket `aip-documents`. Use `upload_file_to_storage` and `create_signed_url` from `app/storage.py`. **Never use `get_public_url` for Aip.**
- Downloads go through `GET /aip/.../documents/{id}/download`. It checks scope, writes `aip_document_downloads` and the audit log, stamps the PDF with "Prepared for <investor name>, <date>" (pypdf, if the `watermark_downloads` setting is on), then returns the file, or a signed URL that expires in 60 seconds.
- Receipts and KYC files use the same bucket under `receipts/` and `kyc/`. KYC files are admin only and never visible to the `viewer` role.
- Size limit 20 MB; only PDF, PNG and JPG are accepted.

## 7. Data that comes from the existing platform

Company metrics should not be typed in by hand where the platform already knows them. Add a monthly job (`app/worker.py`, first day of the month, 02:00 EAT) that writes `aip_metric_points` as **unverified**. An admin then verifies each month before investors can see it.

| Metric | Source |
|---|---|
| Completed bookings | bookings with a completed status, by completion month |
| Active vehicles | cars with at least one completed booking in the month |
| Listed vehicles | cars listed and approved at month end |
| Gross booking value | sum of completed booking totals |
| Company revenue | Ardena commission and fees from the ledger (`app/services/ledger.py`) |
| Partners | active hosts plus B2B accounts |

Investors only see points where `verified_at` is set.

## 8. Enquiries from corp.ardena.co.ke

The Early Partners form on `investors.html` posts to Formspree today. Point it at `POST /api/v1/aip/public/enquiries`, which is public, rate limited (5 per hour per IP) and protected by a honeypot field. That makes each enquiry appear in the Aip pipeline automatically. Then:

- email `ir@ardena.co.ke` with a summary;
- reply to the sender with the existing acknowledgement wording ("does not mean an investment opportunity has been offered").

## 9. Notifications

`services/notify.py` sends an email and writes an `aip_notifications` row when:

- an update is published (all active investors);
- a document is shared (all investors, or one);
- a vote opens, or closes in 48 hours and the investor has not voted;
- a meeting notice goes out, or the meeting is 24 hours away;
- an admin replies to an investor message.

Admins are notified of new enquiries, new investor messages, missing receipts, filings due within 14 days, and updates waiting for approval.

Investors can turn each email kind off (`aip_settings` per investor, or a small `aip_investor_prefs` table). The in-app notification is always written.

## 10. Config and deployment

- `app/config.py`: `AIP_ACCESS_TOKEN_EXPIRE_MINUTES = 480`, `AIP_BASE_URL = "https://aip.ardena.co.ke"`, `AIP_STORAGE_BUCKET = "aip-documents"`, `AIP_IR_EMAIL = "ir@ardena.co.ke"`.
- **CORS:** the default `CORS_ALLOW_ORIGIN_REGEX` in `app/main.py` already matches `https://aip.ardena.co.ke`. If production overrides that variable, add the Aip origin explicitly.
- Rate limits: login and verify-otp at 10 per 15 minutes per IP and per email; resend-otp as in the admin flow.
- The Aip frontend stays a static site. Replace `js/data.js` with a small API client that calls the endpoints in API.md with `Authorization: Bearer <token>`, held in memory and `sessionStorage` (not `localStorage`).

## 11. Order of work

1. Migration with the tables in section 5; `aip_admin_access` mapping; `deps.py`.
2. Auth (section 3) and `GET /aip/me`. The frontend can switch to real sign-in at this point.
3. Investors, rounds, holdings, cap table. Admin investor and round pages, and the investor overview and holding pages.
4. Documents and storage (section 6).
5. Updates, read tracking, notifications.
6. Budget, transactions, receipts, cash, statements (use of funds and financials).
7. Metrics job (section 7) and verification.
8. Meetings, resolutions, votes; messages.
9. Public enquiry endpoint and pointing the corp site form at it.
10. Audit log viewer, settings, CSV exports.

## 12. Tests

Add `tests/aip/` covering:

- admin login through Aip with an existing admin, a `customer_service` admin (403), and a disabled admin (403);
- an investor who has not accepted the invitation (401);
- a token for one investor cannot read another investor's holdings, documents, threads or votes (404, not 403, so the endpoint does not reveal that the record exists);
- an Ardena admin token without `aud=aip` is rejected;
- one vote per investor per resolution, and no vote after closing;
- money totals add up (budget against actual, cap table matches the issued share count).
