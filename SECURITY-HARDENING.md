# Security Hardening Plan

**Created:** 2026-02-03
**Status:** CRITICAL — Multiple services exposed without auth

## Current Vulnerabilities

### 1. VNC (Port 5901) — HIGH RISK
- Exposed on 0.0.0.0 (public)
- Weak password: `clawd123`
- Anyone can control the desktop

### 2. 2nd-Brain Dashboard (Port 3000) — CRITICAL
- Exposed on all interfaces
- **ZERO authentication**
- Sensitive APIs:
  - `/api/higgsfield/*` — AI generation jobs
  - `/api/phone-farm/command` — Execute device commands
  - `/api/construction/*` — Business data

### 3. RDP (Port 3389) — MEDIUM
- Exposed publicly

### 4. No Firewall
- UFW not enabled

---

## Immediate Fixes (Do Now)

### Step 1: Enable Firewall
```bash
sudo ufw default deny incoming
sudo ufw default allow outgoing
sudo ufw allow ssh
sudo ufw enable
```

### Step 2: Bind VNC to localhost only
Edit `/etc/tigervnc/vncserver.users` or restart with:
```bash
vncserver -kill :1
vncserver :1 -localhost yes
```
Access via SSH tunnel: `ssh -L 5901:localhost:5901 user@server`

### Step 3: Bind 2nd-brain to localhost
In `2nd-brain/package.json` or next.config:
```json
"dev": "next dev -H 127.0.0.1"
```
Or use env: `HOST=127.0.0.1 npm run dev`

### Step 4: Add Basic Auth to 2nd-brain
Create `2nd-brain/middleware.ts`:
```typescript
import { NextResponse } from 'next/server'
import type { NextRequest } from 'next/server'

const VALID_TOKEN = process.env.DASHBOARD_TOKEN || 'change-me-in-production'

export function middleware(request: NextRequest) {
  // Allow localhost
  const ip = request.ip || request.headers.get('x-forwarded-for')
  if (ip === '127.0.0.1' || ip === '::1') {
    return NextResponse.next()
  }
  
  // Check auth header
  const authHeader = request.headers.get('authorization')
  if (authHeader === `Bearer ${VALID_TOKEN}`) {
    return NextResponse.next()
  }
  
  // Check cookie
  const token = request.cookies.get('dashboard_token')?.value
  if (token === VALID_TOKEN) {
    return NextResponse.next()
  }
  
  return new NextResponse('Unauthorized', { status: 401 })
}

export const config = {
  matcher: '/api/:path*',
}
```

---

## Better Long-term Solution

### Cloudflare Tunnel with Access
1. Already have cloudflared running
2. Add Cloudflare Access policy
3. Require Google/GitHub login for dashboard access
4. Zero trust — no ports exposed

### Proper Auth (NextAuth.js)
- Google OAuth
- Session management
- Role-based access

---

## Quick Wins (5 minutes)

1. **Change VNC password:**
   ```bash
   vncpasswd
   ```

2. **Block 3000 externally:**
   ```bash
   sudo ufw deny 3000
   sudo ufw allow from 127.0.0.1 to any port 3000
   ```

3. **Block VNC externally:**
   ```bash
   sudo ufw deny 5901
   ```

---

## Verification

After fixes, verify:
```bash
# From external machine
nmap -p 3000,5901,3389 YOUR_SERVER_IP

# Should show: filtered or closed
```
