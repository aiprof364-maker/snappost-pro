# Admin users endpoint

`GET /api/admin/users` returns the owner account list. It includes email addresses, names, and business names. It is owner-only. Do not share the response.

This is separate from `GET /api/admin/stats`, which returns counts and no personal data. See `docs/admin-stats.md`.

Both routes use the same `ADMIN_STATS_TOKEN` bearer token. The comparison is constant time. Until that variable is set to a non-blank value, this route responds with HTTP 404 and does not query the database.

## Request

```bash
curl -sS \
  -H "Authorization: Bearer $ADMIN_STATS_TOKEN" \
  https://snappostpro.com/api/admin/users
```

`?real=1` returns only accounts that count as real customers. The flag is the same rule as `realAccounts` on the stats endpoint: not an admin, not the configured admin or owner address, not `OWNER_OPEN_ID`, not `mail.grokbot.com`, and not an address on SnapPost's own domains.

Send the token only in the `Authorization` header. A missing or wrong token returns HTTP 401. A database read failure returns HTTP 503. Responses use `Cache-Control: no-store`.

The route only runs `SELECT` queries. It does not create or change rows.

## Response

`generated_at` is when the list was read, as an ISO-8601 timestamp.

Each account has:

- `id`
- `email`, `name`, `businessName`, and `trade` (null when that value is blank)
- `plan`, `role`, and `subscriptionStatus`
- `createdAt` (ISO-8601, or null if the stored time cannot be read)
- `isReal` (false for admin, owner, `mail.grokbot.com`, and SnapPost company domains)
- `posts.drafts`, `posts.published`, and `posts.failed`
- `lastActivityAt`: the latest of last sign-in, the account `updatedAt`, and that account's newest post `createdAt` or `updatedAt`

Accounts are newest first. The response never includes password hashes, session tokens, OAuth open ids, Facebook tokens, or Stripe customer or subscription ids.

```json
{
  "generated_at": "2026-12-08T07:16:00.000Z",
  "accounts": [
    {
      "id": 12,
      "email": "ada@example.com",
      "name": "Ada",
      "businessName": "Ada Plumbing",
      "trade": "Plumber",
      "plan": "starter",
      "role": "user",
      "subscriptionStatus": "trialing",
      "createdAt": "2026-12-08T07:20:00.000Z",
      "isReal": true,
      "posts": { "drafts": 1, "published": 0, "failed": 0 },
      "lastActivityAt": "2026-12-08T07:30:00.000Z"
    }
  ]
}
```
