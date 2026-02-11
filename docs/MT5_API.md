# MT5 Trade Import API

## Endpoint

```
POST /api/mt5/import
```

## Authentication

Use the `Authorization` header with a Bearer token:

```
Authorization: Bearer <journal_token>
```

## Request Payload

The EA sends only fields available from MT5:

```json
{
  "symbol": "XAUUSD",
  "side": "BUY",
  "quantity": 0.10,
  "entry_price": 2331.50,
  "exit_price": 2340.20,
  "entry_date": "2025-01-04 14:30:00",
  "exit_date": "2025-01-04 15:45:00",
  "pnl": 87.00,
  "fees": -3.20,
  "account_number": "12345678",
  "ticket_id": "987654321"
}
```

### Required Fields
- `symbol` (string)
- `side` (string: "BUY" or "SELL")
- `quantity` (number)
- `entry_price` (number)
- `entry_date` (string: YYYY-MM-DD HH:MM:SS)
- `account_number` (string)
- `ticket_id` (string)

### Optional Fields
- `exit_price` (number)
- `exit_date` (string)
- `pnl` (number)
- `fees` (number: commission + swap combined)

## Response

### Success (200)
```json
{
  "success": true,
  "trade": { ... },
  "action": "created" | "updated"
}
```

### Error Responses

**401 Unauthorized**
```json
{
  "error": "Missing authorization token"
}
```
or
```json
{
  "error": "Invalid or inactive token"
}
```

**400 Bad Request**
```json
{
  "error": "Missing required fields"
}
```
or
```json
{
  "error": "Account number does not match token"
}
```

**404 Not Found**
```json
{
  "error": "Account not found"
}
```

**500 Internal Server Error**
```json
{
  "error": "Internal server error",
  "details": "..."
}
```

## Column Mapping

| MT5 Field | Database Column |
|-----------|----------------|
| symbol | symbol |
| BUY / SELL | side (long/short) |
| volume | quantity |
| open price | entry_price |
| close price | exit_price |
| open time | entry_date |
| close time | exit_date |
| profit | pnl |
| commission + swap | fees |

## Auto-Populated Fields

- `status` → "imported"
- `day_of_week` → derived from entry_date
- `created_at` → now()
- `updated_at` → now()

## NULL Fields (Manual Entry)

- setup
- notes
- emotional_state
- session
- timeframe
- news_impact
- risk
- risk_reward
- pnl_percentage

## Idempotency

The API uses UPSERT logic based on:
```
UNIQUE (ticket_id, account_id)
```

Duplicate submissions will update the existing trade record.

## Testing with cURL

```bash
curl -X POST https://your-domain.vercel.app/api/mt5/import \
  -H "Authorization: Bearer your_journal_token" \
  -H "Content-Type: application/json" \
  -d '{
    "symbol": "EURUSD",
    "side": "BUY",
    "quantity": 1.0,
    "entry_price": 1.0850,
    "exit_price": 1.0920,
    "entry_date": "2025-01-04 10:00:00",
    "exit_date": "2025-01-04 12:00:00",
    "pnl": 70.00,
    "fees": -2.50,
    "account_number": "12345678",
    "ticket_id": "123456789"
  }'
```

## Environment Variables Required

Set in Vercel:
- `SUPABASE_URL`
- `SUPABASE_SERVICE_ROLE_KEY` (or anon key with proper RLS)

## Notes

- No UI components - backend only
- Production-ready error handling
- Proper validation on all inputs
- Token verification on every request
- Idempotent operations prevent duplicates
