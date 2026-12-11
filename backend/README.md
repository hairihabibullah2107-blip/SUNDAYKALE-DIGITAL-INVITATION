# SUNDAYKALE API — production implementation plan

This repository currently contains a React/Vite frontend prototype. The SQL schema in `database/schema.sql` is the proposed MySQL data foundation; it has **not** been executed against a database.

## Hosting target

Designed for a Hostinger plan that supports PHP 8.2+ and MySQL 8. Confirm the selected plan's PHP version, database limits, upload limits, and cron support before deployment.

## Suggested backend structure

```
backend/
  public/
    index.php
    .htaccess
  app/
    Controllers/
    Middleware/
    Models/
    Services/
  config/
    app.php
    database.php
  storage/
    uploads/
  routes/
    api.php
  .env.example
database/
  schema.sql
```

## API contract

All endpoints use `/api/v1`. JSON responses use `{ "data": ..., "message": "..." }`; errors use an appropriate HTTP status and `{ "error": { "code": "...", "message": "..." } }`.

### Public
- `GET /templates?event_type=&page=` — published template catalog.
- `GET /invitations/{slug}` — published invitation and public-safe content.
- `POST /invitations/{slug}/rsvp` — validate guest name, attendance, guest count and message; apply rate limiting.
- `GET /invitations/{slug}/guestbook` — approved public wishes only.

### Authenticated customer
- `POST /auth/register`, `POST /auth/login`, `POST /auth/logout`, `GET /me`.
- `GET /me/invitations`, `POST /me/invitations`, `PATCH /me/invitations/{id}`, `POST /me/invitations/{id}/publish`.
- `POST /me/invitations/{id}/media` — authenticated multipart upload with MIME, size and ownership checks.

### Admin
- `GET /admin/overview`.
- CRUD `/admin/templates`, `/admin/plans`, `/admin/invitations`, `/admin/users`.
- `GET /admin/invitations/{id}/rsvps`, `GET /admin/invitations/{id}/guests`.
- `POST /admin/invitations/{id}/guests/{guestId}/check-in`.

### Payments
- `POST /payments/checkout` creates a pending payment with a server-generated invoice.
- `POST /payments/webhook/{provider}` verifies provider signature before changing payment status.
- Never accept a client-side claim that a payment is paid.

## Security requirements

1. Use password hashing with PHP `password_hash()` / `password_verify()`; never store plaintext PINs or passwords.
2. Use server-side sessions or short-lived signed tokens, HTTPS, CSRF protection for cookie sessions, secure/HttpOnly/SameSite cookies, and role checks on every admin endpoint.
3. Use PDO prepared statements. Keep database credentials and payment secrets in server-side environment configuration only.
4. Validate ownership for every customer invitation and uploaded file. Generate random guest tokens; do not expose sequential database IDs publicly.
5. Validate uploads by detected MIME type, extension allowlist, size limit and image decoding. Store outside executable public paths where possible; generate random filenames.
6. Rate-limit login, RSVP and webhook endpoints. Verify payment webhook signatures and make webhook processing idempotent.
7. Log admin changes without logging passwords, tokens, payment secrets or unnecessary personal data.
8. Back up MySQL and uploaded media; define retention and deletion procedures.

## Delivery sequence

1. Provision staging PHP/MySQL and run `database/schema.sql`.
2. Implement health check, database connection and authentication.
3. Implement template and invitation CRUD, then public invitation and RSVP endpoints.
4. Implement media uploads and admin management.
5. Integrate one payment provider only after merchant account and webhook credentials are ready.
6. Add QR guest check-in, automated tests, backups and production monitoring.

## Important

Do not publish the current browser-only admin as a secure administration system. Do not connect this project to the SANDIKALE Kasir or Digital Showroom databases.
