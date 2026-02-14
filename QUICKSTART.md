# 🚀 Quick Start Guide

## 📦 What You Have

A **production-ready** Smart Luggage Tracking System with:
- ✅ Separate Conductor & Passenger interfaces
- ✅ Offline-first architecture with SQLite
- ✅ Military-grade security (HMAC, JWT, RLS)
- ✅ QR code scanning & generation
- ✅ Tamper-proof sync mechanism

---

## ⚡ 5-Minute Setup

### Step 1: Install Dependencies
```bash
# Run the setup script
setup.bat

# OR manually:
cd server && npm install
cd ../client && npm install
```

### Step 2: Configure Supabase
1. Create account at [supabase.com](https://supabase.com)
2. Create new project
3. Run `database/schema.sql` in SQL Editor
4. Copy Project URL and Service Role Key

### Step 3: Configure Environment

**server/.env:**
```env
SUPABASE_URL=https://xxx.supabase.co
SUPABASE_SERVICE_ROLE_KEY=eyJhbGc...
JWT_SECRET=<run: node -e "console.log(require('crypto').randomBytes(32).toString('hex'))">
SYNC_TOKEN=<run: node -e "console.log(require('crypto').randomBytes(32).toString('hex'))">
TRIP_SECRET=<run: node -e "console.log(require('crypto').randomBytes(32).toString('hex'))">
PORT=5000
```

**client/.env:**
```env
VITE_API_URL=http://localhost:5000/api
VITE_PUBLIC_SUPABASE_URL=https://xxx.supabase.co
VITE_PUBLIC_SUPABASE_ANON_KEY=eyJhbGc...
```

### Step 4: Start Development
```bash
# Terminal 1 - Backend
cd server
npm run dev

# Terminal 2 - Frontend
cd client
npm run dev
```

### Step 5: Test
- Conductor: http://localhost:5173/conductor/login
- Passenger: http://localhost:5173/

---

## 🎯 Key Routes

| Interface | Route | Purpose |
|-----------|-------|---------|
| Passenger | `/` | Landing page (enter PNR) |
| Passenger | `/track-bag/:pnr` | View QR & bag status |
| Conductor | `/conductor/login` | Login with PIN |
| Conductor | `/conductor/dashboard` | Scan & manage luggage |

---

## 🔐 Security Highlights

### What's Protected
✅ **QR Codes:** HMAC-signed, expire in 24h  
✅ **API Endpoints:** JWT + role verification  
✅ **Offline Sync:** Row signatures prevent tampering  
✅ **Database:** Row Level Security (RLS)  
✅ **Inputs:** Sanitized against XSS  
✅ **IDs:** UUIDs (no enumeration)  

### What's NOT in Frontend
❌ Service Role Key  
❌ JWT Secret  
❌ Sync Token  
❌ Trip Secret  

---

## 📱 User Flows

### Conductor Workflow
1. Login → Dashboard
2. Click "Start Scanning"
3. Scan passenger ticket QR
4. Scan luggage tag QR
5. View manifest (red = unload next)
6. If offline, click "Sync" when online

### Passenger Workflow
1. Enter PNR → Submit
2. View secure QR token
3. Show QR to conductor
4. Check bag status
5. Report issue if needed

---

## 🛠️ Tech Stack

```
Frontend:  React + Vite + Tailwind CSS
Backend:   Node.js + Express
Database:  Supabase (PostgreSQL) + SQLite
Auth:      JWT + bcrypt
Security:  HMAC-SHA256 + validator
QR:        react-qr-reader + qrcode.react
```

---

## 📚 Documentation

| File | Purpose |
|------|---------|
| `README.md` | Full setup guide |
| `SECURITY.md` | Security architecture |
| `DEPLOYMENT.md` | Production deployment |
| `API_TESTING.md` | API documentation |
| `FEATURES.md` | Feature checklist |

---

## 🚨 Common Issues

### "Camera not working"
- **Fix:** Use HTTPS (required for camera API)
- **Dev:** Use `localhost` (allowed without HTTPS)

### "Sync failed"
- **Check:** Network connection
- **Check:** Supabase credentials
- **Check:** Row signatures valid

### "403 Forbidden"
- **Check:** JWT token valid
- **Check:** Role matches endpoint
- **Check:** RLS policies enabled

### "Duplicate scan"
- **Expected:** System prevents scanning same bag twice
- **Fix:** Use different bag QR or reset trip

---

## 🎨 UI Design

### Conductor (Dark Mode)
- Background: `bg-gray-900`
- Accent: `bg-blue-600`
- Alert: `bg-red-900` (unload items)

### Passenger (Light Mode)
- Background: `bg-white`
- Accent: `bg-blue-600`
- Gradient: `from-blue-500 to-purple-600`

---

## 🔄 Offline Mode

### How It Works
1. **Online:** Data saved to Supabase
2. **Offline:** Data saved to SQLite
3. **Back Online:** Click "Sync" button
4. **Verification:** Backend checks signatures
5. **Result:** Valid rows synced, tampered rows rejected

### Signature Process
```
Row Signature = HMAC(bag_qr_id + timestamp, SYNC_TOKEN)
```

---

## 📊 Database Schema

```sql
conductors (id, trip_id, pin_hash, name)
passengers (id, pnr, seat_number, trip_id, destination)
luggage_logs (id, trip_id, bag_qr_id, passenger_hash, status)
issues (id, ticket_id, issue, reported_at)
```

---

## 🧪 Testing

### Test Conductor Login
```bash
curl -X POST http://localhost:5000/api/auth/conductor/login \
  -H "Content-Type: application/json" \
  -d '{"pin":"1234","tripId":"TRIP001"}'
```

### Test Passenger Token
```bash
curl -X POST http://localhost:5000/api/auth/passenger/token \
  -H "Content-Type: application/json" \
  -d '{"pnr":"PNR12345"}'
```

---

## 🚀 Deployment

### Quick Deploy
1. **Backend:** Railway/Render
2. **Frontend:** Vercel/Netlify
3. **Database:** Supabase (already cloud)

See `DEPLOYMENT.md` for detailed steps.

---

## 📞 Support

- **Security Issues:** See `SECURITY.md`
- **API Reference:** See `API_TESTING.md`
- **Features:** See `FEATURES.md`

---

## ✅ Production Checklist

Before going live:
- [ ] Rotate all secrets (not using examples)
- [ ] Enable HTTPS
- [ ] Configure CORS whitelist
- [ ] Test offline sync thoroughly
- [ ] Add test data to Supabase
- [ ] Run security audit
- [ ] Set up monitoring
- [ ] Configure backups

---

**Built with ❤️ for secure, offline-first bus logistics**
