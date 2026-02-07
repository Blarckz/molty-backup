# RedditPulse — Deployment Guide (Hetzner + Coolify)

Production deployment on a Hetzner VPS using Coolify as the self-hosted PaaS.

---

## 1. Hetzner Server Setup

### 1.1 Create a VPS

1. Sign in at [Hetzner Cloud Console](https://console.hetzner.cloud/)
2. **New Project** → name it `redditpulse`
3. **Add Server**:
   - **Location:** Falkenstein (FSN1) or Nuremberg (NBG1) — lowest latency to EU
   - **Image:** Ubuntu 24.04
   - **Type:** CX31 (4 vCPU, 8 GB RAM, 80 GB SSD) — ~€8.5/mo
   - **SSH Key:** Add your public key (or create one: `ssh-keygen -t ed25519`)
   - **Networking:** Enable IPv4 + IPv6
   - **Name:** `redditpulse-prod`
4. Click **Create & Buy Now**

### 1.2 Initial Server Hardening

```bash
ssh root@YOUR_SERVER_IP

# Update system
apt update && apt upgrade -y

# Create deploy user
adduser deploy
usermod -aG sudo deploy

# Copy SSH key to deploy user
mkdir -p /home/deploy/.ssh
cp ~/.ssh/authorized_keys /home/deploy/.ssh/
chown -R deploy:deploy /home/deploy/.ssh

# Disable root SSH login
sed -i 's/PermitRootLogin yes/PermitRootLogin no/' /etc/ssh/sshd_config
systemctl restart sshd

# Basic firewall
ufw allow OpenSSH
ufw allow 80
ufw allow 443
ufw allow 8000   # Coolify dashboard
ufw enable
```

---

## 2. Install Coolify

SSH as the deploy user (or root for install):

```bash
ssh root@YOUR_SERVER_IP

curl -fsSL https://cdn.coollabs.io/coolify/install.sh | bash
```

This installs Docker, Coolify, and all dependencies. Takes ~2-3 minutes.

Once done:
1. Open `http://YOUR_SERVER_IP:8000` in your browser
2. Create your admin account
3. Complete the initial setup wizard

---

## 3. Set Up PostgreSQL

### In Coolify Dashboard:

1. Go to **Resources** → **New** → **Database** → **PostgreSQL**
2. Configuration:
   - **Name:** `redditpulse-db`
   - **Version:** 16
   - **Database:** `redditpulse`
   - **Username:** `redditpulse`
   - **Password:** (generate a strong one — save it)
3. Click **Deploy**
4. Note the **internal connection URL** — looks like:
   ```
   postgresql://redditpulse:PASSWORD@redditpulse-db:5432/redditpulse
   ```

---

## 4. Set Up Redis

### In Coolify Dashboard:

1. Go to **Resources** → **New** → **Database** → **Redis**
2. Configuration:
   - **Name:** `redditpulse-redis`
   - **Version:** 7
   - **Password:** (generate a strong one — save it)
3. Click **Deploy**
4. Note the **internal connection URL** — looks like:
   ```
   redis://:PASSWORD@redditpulse-redis:6379
   ```

---

## 5. Deploy the App

### 5.1 Connect Git Repository

1. In Coolify: **Resources** → **New** → **Application**
2. Select **Public Repository** (or connect GitHub/GitLab)
3. Repository URL: `https://github.com/YOUR_USER/redditpulse`
4. Branch: `main`
5. Build Pack: **Dockerfile** (auto-detected from repo root)

### 5.2 Configure Build Settings

In the app settings:

| Setting | Value |
|---------|-------|
| Dockerfile Location | `/Dockerfile` |
| Port | `3000` |
| Health Check Path | `/` |

### 5.3 Set Environment Variables

Go to **Environment Variables** tab and add ALL of these:

```env
NODE_ENV=production
NEXT_PUBLIC_APP_URL=https://redditpulse.yourdomain.com
NEXTAUTH_SECRET=<openssl rand -base64 32>
NEXTAUTH_URL=https://redditpulse.yourdomain.com
DATABASE_URL=postgresql://redditpulse:PASSWORD@redditpulse-db:5432/redditpulse
REDIS_URL=redis://:PASSWORD@redditpulse-redis:6379
NOWPAYMENTS_API_KEY=<your-key>
NOWPAYMENTS_IPN_SECRET=<your-secret>
```

**Optional (Google OAuth):**
```env
GOOGLE_CLIENT_ID=<from-google-console>
GOOGLE_CLIENT_SECRET=<from-google-console>
```

### 5.4 Deploy

Click **Deploy** and watch the build logs. First build takes ~3-5 minutes.

---

## 6. Domain + SSL

### 6.1 DNS Setup

Add an **A record** pointing to your Hetzner server IP:

```
Type: A
Name: redditpulse (or @ for root)
Value: YOUR_SERVER_IP
TTL: 300
```

### 6.2 Configure in Coolify

1. Go to your app → **Settings**
2. **Domains:** add `https://redditpulse.yourdomain.com`
3. Coolify auto-provisions a **Let's Encrypt SSL** certificate
4. Wait ~1 minute for cert issuance

### 6.3 Verify

```bash
curl -I https://redditpulse.yourdomain.com
# Should return 200 OK with valid SSL
```

---

## 7. First-Run Checklist

After the first successful deploy:

### 7.1 Run Prisma Migrations

In Coolify, open a **terminal** into the running app container (or SSH exec):

```bash
# In Coolify: App → Terminal, or:
docker exec -it <container-id> sh

# Run migrations
npx prisma migrate deploy

# (Optional) Seed if you have a seed script
npx prisma db seed
```

### 7.2 Verify Services

```bash
# Check app health
curl https://redditpulse.yourdomain.com

# Check database connection (from app container)
npx prisma db execute --stdin <<< "SELECT 1;"

# Check Redis (from server)
docker exec -it redditpulse-redis redis-cli -a PASSWORD ping
# Should return: PONG
```

### 7.3 Post-Deploy Checklist

- [ ] App loads at your domain with valid HTTPS
- [ ] Prisma migrations applied successfully
- [ ] Can sign up / sign in (NextAuth working)
- [ ] Google OAuth callback URL configured (if using):
      `https://redditpulse.yourdomain.com/api/auth/callback/google`
- [ ] NOWPayments IPN webhook URL set in their dashboard:
      `https://redditpulse.yourdomain.com/api/webhooks/nowpayments`
- [ ] Redis connected (BullMQ queues operational)
- [ ] Monitoring/alerts configured in Coolify

---

## 8. Ongoing Operations

### Redeployment

Coolify supports:
- **Auto-deploy on push** — enable in app settings → Webhooks
- **Manual deploy** — click Deploy in dashboard
- **Rollback** — click any previous deployment to redeploy it

### Database Backups

```bash
# Manual backup
docker exec redditpulse-db pg_dump -U redditpulse redditpulse > backup_$(date +%Y%m%d).sql

# Automated: use Coolify's built-in backup scheduler
# Settings → Backup → Enable with S3 or local path
```

### Scaling

The CX31 (4 vCPU / 8 GB) handles ~1,000 concurrent users comfortably. To scale:
- **Vertical:** Upgrade to CX41 (8 vCPU / 16 GB) via Hetzner console — ~2 min downtime
- **Horizontal:** Add a second server + load balancer when you outgrow one box

### Logs

```bash
# App logs
docker logs -f <app-container-id> --tail 100

# Or in Coolify dashboard → App → Logs
```

---

## Cost Estimate

| Resource | Monthly Cost |
|----------|-------------|
| Hetzner CX31 | ~€8.50 |
| Domain | ~€10/year |
| **Total** | **~€9/month** |

Everything else (Coolify, Let's Encrypt, PostgreSQL, Redis) is self-hosted and free.
