# Aleeza — Backend / Database Architecture (official launch)

Demo abhi static hai, orders browser localStorage (aleeza_orders_v2) mein
structured records hain. Official launch par yehi shape server DB mein jayegi.

## Tables
- customers(id, name, whatsapp unique, created_at)
- services(id, slug, name, price_pkr, delivery, active)
- orders(id ALZ-XXXXXX, customer_id, service_id, drive_url, reference_url,
  format, captions, requirements, amount_pkr, status
  [pending_verification|verified|editing|delivered|rejected], created_at)
- payments(id, order_id, method, trx_id UNIQUE, screenshot_url,
  screenshot_sha256 UNIQUE, screenshot_phash, verified_by, verified_at)
- order_events(id, order_id, status, note, created_at)  -- tracking history
- admin_users(id, email, password_hash, role)          -- server login only
- content(key, value_json)                              -- site text/prices

## API
- POST /api/orders            (validate Drive host, TRX format, rate limit)
- GET  /api/orders/:id?phone= (tracking, attempt limit)
- POST /api/payments/screenshot (server image checks + hash duplicate)
- POST /api/admin/login       (httpOnly cookie, CSRF)
- PATCH /api/admin/orders/:id (verify/reject, writes order_events)
- GET/PUT /api/admin/content, /api/admin/services, /api/admin/samples
- POST /api/chat              (AI server proxy, API key sirf server env mein)

## Rules
TRX ID aur screenshot hash database UNIQUE, fake screenshot manual verify
final, secrets kabhi frontend mein nahi, daily DB backup.
