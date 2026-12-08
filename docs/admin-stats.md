# Admin stats endpoint

`GET /api/admin/stats` returns the same aggregate counts as the admin dashboard at `/admin`. It is read-only. The response has no email addresses, names, or other personal data.

An automated check can call it with a bearer token. The dashboard itself still uses the admin magic link.

## Railway variable

Add this variable on the Railway service that serves `snappostpro.com`:

`ADMIN_STATS_TOKEN`

Generate a 256-bit token locally and paste only the value into Railway. Do not commit it, and do not put it in the URL.

```bash
openssl rand -hex 32
```

Save the variable and redeploy, or restart the service, so the process picks it up. Until `ADMIN_STATS_TOKEN` is set to a non-blank value, `GET /api/admin/stats` responds with HTTP 404 and does not query the database.

## Request

```bash
curl -sS \
  -H "Authorization: Bearer $ADMIN_STATS_TOKEN" \
  https://snappostpro.com/api/admin/stats
```

The token is compared in constant time. Send it only in the `Authorization` header. A missing or wrong token returns HTTP 401. A database read failure returns HTTP 503. Responses use `Cache-Control: no-store`.

## Response

`generated_at` is when the counts were read, as an ISO-8601 timestamp.

`realAccounts.count` is accounts that are not internal or test. The excluded accounts are:

- `role` of `admin`
- the configured admin address (`ADMIN_EMAIL`, otherwise `OWNER_EMAIL`, otherwise `admin@snappostpro.com`)
- `OWNER_EMAIL` when it is set to a different address
- `OWNER_OPEN_ID` when it matches the account
- any address at `mail.grokbot.com`
- any address on SnapPost's own domains: `snappostpro.com`, `snappost.pro`, `getsnappost.pro`, `getsnappostpro.com`, `snappostpro.online`, `snappostpro.site`, `snappostpro.team`, and `trysnappost.pro`

A subdomain counts too (`ops@mail.snappostpro.com`), including plus tags (`team+alerts@trysnappost.pro`). A longer lookalike such as `person@trysnappost.pro.example` or `person@notsnappostpro.com` does not. Set `INTERNAL_EMAIL_DOMAINS` to a comma-separated list to replace those company domains. Leave it unset or blank to keep the list above. `mail.grokbot.com` stays excluded either way.

`realAccounts.latestCreatedAt` is the newest remaining account's `createdAt`, or `null` when there are none. The field is a timestamp only.

`baseline` is the count start, ISO-8601. The default is `2026-12-08T20:16:00+13:00` (8 Dec 2026, 8:16pm New Zealand). Set `ADMIN_STATS_SINCE` to replace it. A blank or invalid value keeps the default. Nothing stored is deleted. The top-level counts include only real accounts, and only activity on or after `baseline`.

`allTime` repeats `realAccounts`, `subscriberFunnel`, `freePreviewFunnel`, `emailReminders`, and `offers` with the same real-account rule and no start time. The dashboard shows the baseline counts until "Show all-time numbers" is turned on.

`subscriberFunnel.accounts`, `freeAccounts`, `subscriptionTrials`, and `paidSubscribers` are real accounts created on or after the count start. `activatedAccounts` is real accounts with a post created on or after the count start. Clicks, checkout, connected pages, exhausted-post events, promo codes, and referrals use that same start, and they ignore internal accounts. `since` on the funnel is the count start, or `null` inside `allTime`.

`freePreviewFunnel` uses the same start. A preview linked to an internal account, by `userId` or by the address that asked for the email, is left out. `previewsClaimed` counts only a preview that was saved onto a real account (`userId` is set). A `claimedAt` timestamp by itself is not a claim. Anonymous previews with no account and no internal address still count as created. `periodDays` is `null` for the baseline and all-time views.

`emailReminders` is the Trial Expiration Warnings, Renewal Reminders, and free-preview follow-ups. Sent is `accepted` rows in `account_email_delivery` (`trial-ending`, `renewal`, `preview-day-1`, and `preview-day-3`) whose accepted time is on or after the count start. Failed includes `failed` and `uncertain` attempted on or after that start. Rows to admin, owner, `mail.grokbot.com`, or SnapPost company addresses are left out. Pending, retrying, and cancelled rows are not counted. `lastRun` is the latest accepted or attempted time among the rows that remain, or `null`. If that table does not exist yet, every card is zero.

`previewDay1Reminders` is the note sent about 24 hours after a visitor asks to save a free preview, when they still have not opened the link or created an account. `previewDay3Reminders` is the note sent about 72 hours after that request, when they still have not published a post. The account-email worker runs every 15 minutes, so each reminder goes out on the first run after that time. Each address gets each reminder at most once.

```json
{
  "generated_at": "2026-11-26T00:00:00.000Z",
  "realAccounts": {
    "count": 2,
    "latestCreatedAt": "2026-11-20T04:12:00.000Z"
  },
  "subscriberFunnel": {
    "accounts": 4,
    "freeAccounts": 3,
    "activatedAccounts": 1,
    "facebookConnectionClicked": 1,
    "connectedPages": 1,
    "checkoutStarted": 1,
    "subscriptionTrials": 1,
    "paidSubscribers": 0,
    "freePostsExhausted": 1,
    "exhaustedNotUpgraded": 1,
    "paywallShown": 1,
    "promoCodeRedemptions": 1,
    "promoCodeRedemptionsByCode": [{ "code": "CREATOR-1", "count": 1 }],
    "referralSignups": 1,
    "referralBonusesGranted": 1,
    "referralBonusPostsGranted": 2,
    "referralPayingCustomers": 1,
    "referralCreditsApplied": 0,
    "referralCreditsWaiting": 1
  },
  "freePreviewFunnel": {
    "periodDays": 30,
    "previewsCreated": 3,
    "previewsEmailRequested": 2,
    "previewsClaimed": 1,
    "freeAccessRequested": 4,
    "freeAccessOpened": 3,
    "freeAccountsCreated": 2,
    "facebookConnectionClicked": 1,
    "connectedPages": 1,
    "draftsCreated": 1,
    "postsPublished": 1,
    "landingAccounts": { "contractors": 1, "hairdressers": 0 }
  },
  "offers": {
    "freePlanUsers": 2,
    "freePostsMade": 4,
    "foundingSpotsClaimed": 7
  },
  "emailReminders": {
    "trialExpirationWarnings": {
      "sent": 1,
      "failed": 0,
      "lastRun": "2026-11-01T00:00:00.000Z"
    },
    "renewalReminders": { "sent": 2, "failed": 1, "lastRun": null },
    "previewDay1Reminders": { "sent": 0, "failed": 0, "lastRun": null },
    "previewDay3Reminders": { "sent": 0, "failed": 0, "lastRun": null }
  }
}
```

`offers.freePlanUsers` is accounts on the free plan right now. Admin, owner, `mail.grokbot.com`, and SnapPost company-domain accounts are left out, and so is anyone with an active Founding 100 grant or a paid Stripe plan. `offers.freePostsMade` is posts by those free-plan accounts. `offers.foundingSpotsClaimed` is spots that count toward 100. The bot mailbox `d5pjj33g@mail.grokbot.com` and its plus tags do not count.

The endpoint only runs `SELECT` queries. It does not create rows, send email, or call Stripe. Promo codes are the same public codes already shown on the dashboard.

`emailWorker` is the last time the account-email worker finished a pass, including a pass that sent nothing. `lastRun` on a reminder card is still only the last accepted or failed reminder, so those cards stay at zero when nobody was due. The worker runs inside the web process every 15 minutes. It does not send to admin, owner, `mail.grokbot.com`, or SnapPost company addresses.

This response has no email addresses or other personal data. The owner account list, which does include emails, is `GET /api/admin/users` (`docs/admin-users.md`). The per-person funnel, which also includes emails, is `GET /api/admin/funnel` (`docs/admin-funnel.md`).
