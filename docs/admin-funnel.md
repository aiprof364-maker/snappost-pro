# Admin funnel endpoint

`GET /api/admin/funnel` lists real people and the furthest stage each one has reached. It includes email addresses. It is owner-only.

It uses the same `ADMIN_STATS_TOKEN` bearer token as `GET /api/admin/stats`. A missing or wrong token returns HTTP 401. Until the token is set, the route returns HTTP 404. Responses use `Cache-Control: no-store`. The route only reads.

`?all=1` drops the count start and includes older activity. Otherwise the start is `ADMIN_STATS_SINCE`, or `2026-12-08T20:16:00+13:00` when that variable is unset. A person is included when the time they reached their furthest stage is on or after that start.

`?stuckHours=24` changes how long a person can sit on a stage that is not `paid` before `stuck` is true. `FUNNEL_STUCK_HOURS` is the default. Unset means 24.

Test accounts, admin accounts, `mail.grokbot.com`, and SnapPost's own domains are left out.

Stages, in order:

1. `preview_created` — a preview row exists. This step has no email until the visitor asks to save it.
2. `email_requested` — `preview_drafts.requestedEmail`
3. `free_access_requested` — `auth_tokens.email`
4. `account_created`
5. `draft_created`
6. `facebook_connect_clicked`
7. `page_connected`
8. `post_published`
9. `free_posts_exhausted`
10. `paywall_shown`
11. `checkout_started`
12. `trial`
13. `paid`

`lastError` is the latest Facebook connection failure, failed publish, or "Checkout started and not finished" when checkout is the furthest stage. The response has no tokens or Stripe ids.

```json
{
  "generated_at": "2026-12-09T07:16:00.000Z",
  "baseline": "2026-12-08T07:16:00.000Z",
  "since": "2026-12-08T07:16:00.000Z",
  "stuckAfterHours": 24,
  "stages": ["preview_created", "email_requested", "paid"],
  "people": [
    {
      "email": "ada@example.com",
      "stage": "email_requested",
      "reachedAt": "2026-12-08T12:00:00.000Z",
      "stuck": false,
      "lastError": null
    }
  ]
}
```
