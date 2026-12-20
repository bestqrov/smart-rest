# Health Check — 2026-12-20

Scope: quick check of `main` @ `3a0fd7d`. Not a full audit: no `next build`, no UI testing.

## ✅ Passing

| Check | Result |
|---|---|
| TypeScript (`tsc --noEmit`) | 0 errors |
| Lint (`next lint`) | 0 errors, 0 warnings |
| Git remote | No PAT embedded anymore (issue from 2026-11-04 review resolved) |
| `pinDisplay` (plaintext PIN) | No longer in `prisma/schema.prisma` |

## 🔴 Must fix — dependency vulnerabilities

`npm audit --omit=dev`: **33 vulnerabilities (5 critical, 20 high, 8 moderate)**.

Critical:
- **next** (<=16.3.0-preview.10) — SSRF in Server Actions, DoS in image optimization, dev-server info exposure.
- **mongodb** driver — SRV validation redirect, timeout can expose other users' DB replies, OIDC token leak.
- **proxy-addr** (1.1.0–2.0.7) — IP spoofing via IPv4-mapped IPv6. Fix: `npm audit fix`.
- **tar** (<=8.0.1) — arbitrary file create/overwrite via hardlink/symlink path traversal.

## 🟡 Still open (from earlier reviews, not re-verified today)

- **Payment keys:** `src/routes/payment.ts:176` still references platform `STRIPE_SECRET_KEY` / `MOYASAR_SECRET_KEY`. Verify every restaurant uses its own gateway credentials.
- **Pricing conflict:** per-order commission still runs alongside the 49/99/199 USD subscription. Business decision needed.
- **Backups:** verify MongoDB Atlas backup / PITR before launch (code-side backup dashboard is cosmetic).
- **Order status double-completion** bug (2026-11-04 review): fix not confirmed.

## Suggested next steps

1. `npm audit fix` + upgrade `next` and `mongodb`/`prisma` to patched versions.
2. Run `npm run build` and smoke-test.
3. Re-verify the open items above.
