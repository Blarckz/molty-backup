# RedditPulse Production Deploy

**Created:** 2026-02-07 15:24 UTC
**Goal:** Deploy redditpulse.co — security, performance, data migration, SSL
**Status:** Active

## Success Criteria
- redditpulse.co live with SSL
- All data in PostgreSQL (not JSON files)
- Rate limiting on all API routes
- Redis caching for expensive queries
- PM2 cluster mode
- Daily Postgres backups
- Closed port 3002 externally

## Plan
1. Generate NEXTAUTH_SECRET + update .env
2. Install Caddy + configure reverse proxy
3. Firewall: close 3002, allow 80/443
4. JSON → PostgreSQL migration (big job)
5. Rate limiting on all routes
6. Redis caching layer
7. PM2 cluster mode
8. Postgres backup cron
9. Monitor DNS propagation
10. Go live

## Attempts Log
- 15:24 — Starting execution
