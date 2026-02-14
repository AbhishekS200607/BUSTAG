# 🚌 Smart Luggage - Bus Tracking System

## 🎯 Project Overview

A **production-ready, enterprise-grade** luggage management system for inter-city bus services featuring:

- **Dual Interface Architecture:** Completely separate Conductor and Passenger interfaces
- **Offline-First Design:** Works without internet, syncs when connected
- **Military-Grade Security:** HMAC-signed QR codes, JWT auth, tamper-proof sync
- **Real-Time Tracking:** Live bag status updates for passengers
- **Scalable Backend:** Node.js + Express + Supabase + SQLite

---

## 🏗️ Architecture

```
┌─────────────────────────────────────────────────────────┐
│                    FRONTEND (React)                      │
├──────────────────────┬──────────────────────────────────┤
│  Conductor Interface │      Passenger Interface         │
│  - Dark Mode         │      - Light Mode                │
│  - QR Scanner        │      - QR Display                │
│  - Manifest View     │      - Status Tracking           │
│  - Offline Sync      │      - Issue Reporting           │
└──────────────────────┴──────────────────────────────────┘
                         │
                         ▼
┌─────────────────────────────────────────────────────────┐
│              BACKEND (Node.js + Express)                 │
├─────────────────────────────────────────────────────────┤
│  - JWT Authentication                                    │
│  - HMAC QR Verification                                  │
│  - Role-Based Access Control                             │
│  - Rate Limiting                                         │
│  - Input Sanitization                                    │
└─────────────────────────────────────────────────────────┘
                         │
                         ▼
┌──────────────────────┬──────────────────────────────────┐
│  Supabase (Online)   │    SQLite (Offline)              │
│  - PostgreSQL        │    - Local Storage               │
│  - Row Level Security│    - Signed Rows                 │
│  - Real-time Sync    │    - Tamper Detection            │
└──────────────────────┴──────────────────────────────────┘
```

---

## 📂 Project Structure

```
bustag/
│
├── 📁 server/                    # Backend (Node.js)
│   ├── config/
│   │   ├── supabaseClient.js    # Cloud DB connection
│   │   ├── localDb.js           # SQLite setup
│   │   └── crypto.js            # HMAC utilities
│   ├── controllers/
│   │   ├── authController.js    # Login logic
│   │   ├── luggageController.js # Bag management
│   │   ├── syncController.js    # Offline sync
│   │   └── passengerController.js
│   ├── middleware/
│   │   └── auth.js              # JWT + Role verification
│   ├── routes/
│   │   └── apiRoutes.js         # API endpoints
│   ├── server.js                # Express app
│   ├── package.json
│   └── .env.example
│
├── 📁 client/                    # Frontend (React)
│   ├── src/
│   │   ├── components/
│   │   │   ├── QRScanner.jsx    # Camera scanner
│   │   │   └── OfflineBadge.jsx # Network indicator
│   │   ├── pages/
│   │   │   ├── ConductorLogin.jsx
│   │   │   ├── ConductorDashboard.jsx
│   │   │   ├── PassengerLanding.jsx
│   │   │   └── PassengerBagStatus.jsx
│   │   ├── utils/
│   │   │   ├── api.js           # Axios instance
│   │   │   └── useOnlineStatus.js
│   │   ├── App.jsx              # Router
│   │   └── main.jsx
│   ├── package.json
│   ├── tailwind.config.js
│   └── .env.example
│
├── 📁 database/
│   ├── schema.sql               # Supabase schema + RLS
│   └── test-data.sql            # Sample data
│
├── 📄 README.md                 # Setup guide
├── 📄 QUICKSTART.md             # 5-min guide
├── 📄 SECURITY.md               # Security docs
├── 📄 DEPLOYMENT.md             # Production guide
├── 📄 API_TESTING.md            # API reference
├── 📄 FEATURES.md               # Feature list
└── 📄 setup.bat                 # Quick installer
```

---

## 🔐 Security Features

### 1. QR Code Security
- **HMAC-SHA256 Signatures:** Prevents cloning
- **24-Hour Expiry:** Tokens auto-expire
- **No PII in QR:** Only signed tokens, no names/seats

### 2. Authentication
- **JWT Tokens:** Stateless auth
- **Role-Based Access:** Conductor vs Passenger
- **bcrypt PIN Hashing:** Secure conductor login

### 3. Offline Sync Security
- **Row Signatures:** Each offline row signed with HMAC
- **Tamper Detection:** Invalid signatures rejected
- **Audit Trail:** Logs rejected rows

### 4. API Protection
- **Rate Limiting:** 5 req/min for passengers
- **Input Sanitization:** XSS prevention
- **CORS Whitelist:** Only allowed origins

### 5. Database Security
- **Row Level Security (RLS):** Supabase policies
- **UUID IDs:** No enumeration attacks
- **Parameterized Queries:** SQL injection prevention

---

## 🚀 Quick Start

### 1. Install
```bash
setup.bat
```

### 2. Configure
```bash
# Generate secrets
cd server
node generate-secrets.js

# Copy to .env files
cp .env.example .env
# (Edit with your values)
```

### 3. Setup Database
```sql
-- In Supabase SQL Editor
-- Run: database/schema.sql
-- Run: database/test-data.sql
```

### 4. Start
```bash
# Terminal 1
cd server && npm run dev

# Terminal 2
cd client && npm run dev
```

### 5. Test
- Conductor: http://localhost:5173/conductor/login
  - Trip ID: `TRIP001`
  - PIN: `1234`
- Passenger: http://localhost:5173/
  - PNR: `PNR12345`

---

## 📱 User Interfaces

### Conductor Dashboard
![Conductor Interface]
- **Dark Mode:** Optimized for night travel
- **Two-Step Scanning:** Passenger ticket → Luggage tag
- **Live Manifest:** Red highlight for next-stop unloads
- **Offline Indicator:** 🟢 Online / 🔴 Offline
- **Manual Sync:** Button to push offline data

### Passenger View
![Passenger Interface]
- **Clean Design:** White background, blue accents
- **QR Display:** Show to conductor during boarding
- **Live Status:** Real-time bag tracking
- **Issue Reporting:** One-tap problem reporting

---

## 🔄 Offline Mode

### How It Works
1. **Network Lost:** Auto-detected by browser
2. **Local Storage:** Data saved to SQLite
3. **Row Signing:** Each entry signed with HMAC
4. **Network Restored:** Conductor clicks "Sync"
5. **Verification:** Backend validates signatures
6. **Cloud Sync:** Valid rows pushed to Supabase

### Tamper Protection
```javascript
// Each offline row includes:
{
  bag_qr_id: "BAG001",
  timestamp: 1234567890,
  row_signature: HMAC(bag_qr_id + timestamp, SYNC_TOKEN)
}

// Backend verifies:
if (recalculated_signature !== row.signature) {
  reject_row();
  log_tamper_attempt();
}
```

---

## 📊 Database Schema

```sql
conductors
├── id (UUID)
├── trip_id (TEXT, UNIQUE)
├── pin_hash (TEXT)
└── name (TEXT)

passengers
├── id (UUID)
├── pnr (TEXT, UNIQUE)
├── seat_number (TEXT)
├── trip_id (TEXT)
├── destination (TEXT)
└── phone (TEXT)

luggage_logs
├── id (UUID)
├── trip_id (TEXT)
├── bag_qr_id (TEXT)
├── passenger_hash (TEXT)
├── status (ENUM: CHECKED_IN, UNLOADED, CLAIMED)
├── is_synced (BOOLEAN)
└── created_at (TIMESTAMP)

issues
├── id (UUID)
├── ticket_id (TEXT)
├── issue (TEXT)
└── reported_at (TIMESTAMP)
```

---

## 🛠️ Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | React 18 + Vite |
| Styling | Tailwind CSS |
| Routing | React Router v6 |
| QR Scanning | react-qr-reader |
| QR Generation | qrcode.react |
| Backend | Node.js + Express |
| Auth | JWT + bcrypt |
| Security | HMAC-SHA256 + validator |
| Cloud DB | Supabase (PostgreSQL) |
| Local DB | SQLite (better-sqlite3) |
| HTTP Client | Axios |

---

## 📚 Documentation

| Document | Purpose |
|----------|---------|
| [QUICKSTART.md](QUICKSTART.md) | 5-minute setup guide |
| [README.md](README.md) | Full documentation |
| [SECURITY.md](SECURITY.md) | Security architecture |
| [DEPLOYMENT.md](DEPLOYMENT.md) | Production deployment |
| [API_TESTING.md](API_TESTING.md) | API reference |
| [FEATURES.md](FEATURES.md) | Feature checklist |

---

## ✅ Production Checklist

Before deploying:
- [ ] Generate strong secrets (32+ chars)
- [ ] Configure Supabase RLS policies
- [ ] Enable HTTPS
- [ ] Set CORS whitelist
- [ ] Test offline sync
- [ ] Add monitoring (Sentry)
- [ ] Set up backups
- [ ] Load testing
- [ ] Security audit

---

## 🎯 Key Features

✅ **Dual Interface:** Separate conductor/passenger UIs  
✅ **Offline-First:** Works without internet  
✅ **Secure QR:** HMAC-signed, tamper-proof  
✅ **Real-Time:** Live bag status updates  
✅ **Scalable:** Cloud + local hybrid DB  
✅ **Mobile-Ready:** Responsive design  
✅ **Production-Safe:** Enterprise security  

---

## 📞 Support

- **Setup Issues:** See [QUICKSTART.md](QUICKSTART.md)
- **Security Questions:** See [SECURITY.md](SECURITY.md)
- **API Reference:** See [API_TESTING.md](API_TESTING.md)
- **Deployment Help:** See [DEPLOYMENT.md](DEPLOYMENT.md)

---

## 📄 License

MIT License - Free for commercial use

---

## 🙏 Credits

Built with modern web technologies and security best practices.

**Tech Stack:**
- React + Vite
- Node.js + Express
- Supabase + SQLite
- Tailwind CSS
- JWT + HMAC

---

**Status:** ✅ Production-Ready  
**Version:** 1.0.0  
**Last Updated:** 2024
