# 🚀 Deployment Guide

## Prerequisites

- Node.js 18+
- Supabase account
- Domain with SSL certificate

---

## 1. Supabase Setup

### Create Project
1. Go to [supabase.com](https://supabase.com)
2. Create new project
3. Note: `Project URL` and `API Keys`

### Run Schema
1. Go to SQL Editor
2. Paste contents of `database/schema.sql`
3. Execute

### Generate Test Data
```sql
-- Insert test conductor (PIN: 1234)
INSERT INTO conductors (trip_id, pin_hash, name)
VALUES ('TRIP001', '$2a$10$N9qo8uLOickgx2ZMRZoMyeIjZAgcfl7p92ldGxad68LJZdL17lhWy', 'John Doe');

-- Insert test passenger
INSERT INTO passengers (pnr, seat_number, trip_id, destination, phone)
VALUES ('PNR12345', 'A12', 'TRIP001', 'Mumbai', '9876543210');
```

---

## 2. Backend Deployment (Railway/Render)

### Railway
```bash
cd server
railway login
railway init
railway add
```

### Environment Variables
```env
SUPABASE_URL=https://xxx.supabase.co
SUPABASE_SERVICE_ROLE_KEY=eyJhbGc...
JWT_SECRET=<generate_32_char_secret>
SYNC_TOKEN=<generate_32_char_secret>
TRIP_SECRET=<generate_32_char_secret>
PORT=5000
CLIENT_URL=https://your-frontend.vercel.app
```

### Generate Secrets
```bash
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

---

## 3. Frontend Deployment (Vercel/Netlify)

### Vercel
```bash
cd client
npm install -g vercel
vercel
```

### Environment Variables
```env
VITE_API_URL=https://your-backend.railway.app/api
VITE_PUBLIC_SUPABASE_URL=https://xxx.supabase.co
VITE_PUBLIC_SUPABASE_ANON_KEY=eyJhbGc...
```

### Build Command
```bash
npm run build
```

### Output Directory
```
dist
```

---

## 4. CORS Configuration

Update `server/server.js`:
```javascript
app.use(cors({
  origin: 'https://your-frontend.vercel.app',
  credentials: true
}));
```

---

## 5. SSL/HTTPS

**Railway/Render:** Automatic SSL  
**Custom Domain:** Add CNAME record

---

## 6. Database Backup

### Supabase Backup
- Automatic daily backups (Pro plan)
- Manual: SQL Editor → Export

### SQLite Backup
```bash
# On conductor device
cp local.db local.db.backup
```

---

## 7. Monitoring

### Backend Health Check
```bash
curl https://your-backend.railway.app/health
```

### Supabase Logs
Dashboard → Logs → API Logs

### Error Tracking
Add Sentry:
```bash
npm install @sentry/node
```

---

## 8. Production Checklist

- [ ] All secrets rotated (not using example values)
- [ ] HTTPS enforced
- [ ] CORS whitelist configured
- [ ] Rate limiting enabled
- [ ] Supabase RLS policies active
- [ ] Database backups scheduled
- [ ] Error monitoring setup
- [ ] Load testing completed
- [ ] Security audit passed
- [ ] Documentation updated

---

## 9. Scaling

### Backend
- Railway: Auto-scaling
- Add Redis for session management
- Use PM2 for process management

### Database
- Supabase: Auto-scales
- Add read replicas for high traffic

### Frontend
- Vercel: Edge network (automatic)
- Enable caching headers

---

## 10. Maintenance

### Weekly
- Check error logs
- Review sync failures
- Monitor API response times

### Monthly
- Rotate secrets
- Update dependencies
- Review security policies

### Quarterly
- Full security audit
- Load testing
- Disaster recovery drill

---

## Troubleshooting

### Issue: Sync fails
**Check:**
- Network connectivity
- Supabase service status
- Row signatures valid

### Issue: QR scan fails
**Check:**
- Camera permissions
- QR token not expired
- HMAC verification passing

### Issue: 403 Forbidden
**Check:**
- JWT token valid
- Role matches endpoint
- RLS policies correct

---

## Rollback Plan

1. Keep previous deployment active
2. Test new deployment on staging
3. Use blue-green deployment
4. Database migrations reversible

---

## Support

- Backend logs: Railway dashboard
- Frontend logs: Vercel dashboard
- Database logs: Supabase dashboard
