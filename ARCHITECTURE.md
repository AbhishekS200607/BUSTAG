# System Architecture Diagrams

## 1. High-Level Architecture

```
┌─────────────────────────────────────────────────────────────────┐
│                         USERS                                    │
├──────────────────────────┬──────────────────────────────────────┤
│      CONDUCTOR           │         PASSENGER                     │
│   (Bus Staff)            │      (Traveler)                       │
└──────────┬───────────────┴────────────┬─────────────────────────┘
           │                            │
           ▼                            ▼
┌──────────────────────┐    ┌──────────────────────────┐
│  Conductor Interface │    │  Passenger Interface      │
│  /conductor/*        │    │  /                        │
│  - Dark Mode         │    │  - Light Mode             │
│  - QR Scanner        │    │  - QR Display             │
│  - Manifest          │    │  - Status View            │
└──────────┬───────────┘    └────────────┬──────────────┘
           │                              │
           └──────────────┬───────────────┘
                          │
                          ▼
           ┌──────────────────────────────┐
           │      API GATEWAY              │
           │   (Express.js)                │
           │  - JWT Auth                   │
           │  - Rate Limiting              │
           │  - Role Verification          │
           └──────────────┬────────────────┘
                          │
           ┌──────────────┴────────────────┐
           │                               │
           ▼                               ▼
┌──────────────────────┐      ┌──────────────────────┐
│  Supabase (Cloud)    │      │  SQLite (Local)      │
│  - PostgreSQL        │      │  - Offline Storage   │
│  - Row Level Security│      │  - Signed Rows       │
│  - Real-time Sync    │      │  - Tamper Detection  │
└──────────────────────┘      └──────────────────────┘
```

---

## 2. Authentication Flow

```
CONDUCTOR LOGIN:
┌─────────┐
│Conductor│
└────┬────┘
     │ 1. Enter PIN + Trip ID
     ▼
┌─────────────┐
│Login Page   │
└────┬────────┘
     │ 2. POST /api/auth/conductor/login
     ▼
┌─────────────┐
│Backend      │──────► Verify PIN (bcrypt)
└────┬────────┘       Check Trip ID
     │ 3. Generate JWT
     │    {role: "conductor", trip_id: "TRIP001"}
     ▼
┌─────────────┐
│Store Token  │──────► localStorage.setItem('token', jwt)
└────┬────────┘
     │ 4. Redirect to /conductor/dashboard
     ▼
┌─────────────┐
│Dashboard    │
└─────────────┘


PASSENGER LOGIN:
┌─────────┐
│Passenger│
└────┬────┘
     │ 1. Enter PNR
     ▼
┌─────────────┐
│Landing Page │
└────┬────────┘
     │ 2. POST /api/auth/passenger/token
     ▼
┌─────────────┐
│Backend      │──────► Verify PNR exists
└────┬────────┘       Fetch passenger data
     │ 3. Generate JWT
     │    {role: "passenger", pnr: "PNR12345"}
     ▼
┌─────────────┐
│Store Token  │──────► localStorage.setItem('token', jwt)
└────┬────────┘
     │ 4. Redirect to /track-bag/:pnr
     ▼
┌─────────────┐
│Status Page  │
└─────────────┘
```

---

## 3. QR Code Security Flow

```
PASSENGER QR GENERATION:
┌─────────────┐
│Passenger    │
│Requests QR  │
└──────┬──────┘
       │ GET /api/passenger/qr/:pnr
       ▼
┌──────────────────────────────────────┐
│Backend                                │
│                                       │
│ 1. Fetch: pnr, seat, trip_id         │
│                                       │
│ 2. Generate HMAC:                     │
│    payload = pnr + seat + trip_id     │
│    token = HMAC_SHA256(payload, SECRET)│
│                                       │
│ 3. Create QR Data:                    │
│    {                                  │
│      token: "abc123...",              │
│      timestamp: 1234567890,           │
│      trip_id: "TRIP001"               │
│    }                                  │
└──────┬───────────────────────────────┘
       │
       ▼
┌─────────────┐
│Frontend     │──────► Display QR Code
│QRCodeSVG    │        (qrcode.react)
└─────────────┘


CONDUCTOR QR VERIFICATION:
┌─────────────┐
│Conductor    │
│Scans QR     │
└──────┬──────┘
       │ QR Data: {token, timestamp, trip_id}
       ▼
┌──────────────────────────────────────┐
│Backend                                │
│                                       │
│ 1. Check Expiry:                      │
│    if (now - timestamp > 24h) REJECT  │
│                                       │
│ 2. Recalculate HMAC:                  │
│    expected = HMAC_SHA256(payload, SECRET)│
│                                       │
│ 3. Compare (timing-safe):             │
│    if (token !== expected) REJECT     │
│                                       │
│ 4. If valid: Allow luggage check-in   │
└───────────────────────────────────────┘
```

---

## 4. Offline Sync Flow

```
OFFLINE MODE:
┌─────────────┐
│Conductor    │
│Scans Bag    │
└──────┬──────┘
       │ Network: OFFLINE
       ▼
┌──────────────────────────────────────┐
│Frontend                               │
│ Detects: navigator.onLine = false     │
└──────┬───────────────────────────────┘
       │ POST /api/luggage/add {isOffline: true}
       ▼
┌──────────────────────────────────────┐
│Backend                                │
│                                       │
│ 1. Save to SQLite:                    │
│    INSERT INTO luggage_logs           │
│                                       │
│ 2. Generate Signature:                │
│    sig = HMAC(bag_qr_id + timestamp, TOKEN)│
│                                       │
│ 3. Store with signature:              │
│    {id, bag_qr_id, ..., row_signature}│
└───────────────────────────────────────┘


SYNC MODE:
┌─────────────┐
│Conductor    │
│Clicks "Sync"│
└──────┬──────┘
       │ Network: ONLINE
       ▼
┌──────────────────────────────────────┐
│Backend                                │
│                                       │
│ 1. Fetch unsynced rows from SQLite    │
│    WHERE is_synced = 0                │
│                                       │
│ 2. Verify each row:                   │
│    FOR EACH row:                      │
│      expected = HMAC(bag_qr_id + ts, TOKEN)│
│      IF row.signature !== expected:   │
│        REJECT (tampered)              │
│      ELSE:                            │
│        ACCEPT (valid)                 │
│                                       │
│ 3. Push valid rows to Supabase:       │
│    INSERT INTO luggage_logs           │
│                                       │
│ 4. Mark as synced in SQLite:          │
│    UPDATE SET is_synced = 1           │
└───────────────────────────────────────┘
```

---

## 5. API Request Flow

```
PROTECTED ENDPOINT:
┌─────────────┐
│Client       │
└──────┬──────┘
       │ Request with JWT
       │ Authorization: Bearer eyJhbGc...
       ▼
┌──────────────────────────────────────┐
│Middleware: authenticateToken         │
│                                       │
│ 1. Extract token from header          │
│ 2. Verify JWT signature               │
│ 3. Check expiry                       │
│ 4. Decode payload: {role, id, trip_id}│
│ 5. Attach to req.user                 │
└──────┬───────────────────────────────┘
       │ Token valid
       ▼
┌──────────────────────────────────────┐
│Middleware: requireRole('conductor')   │
│                                       │
│ 1. Check req.user.role                │
│ 2. If role !== 'conductor': 403       │
│ 3. If match: Continue                 │
└──────┬───────────────────────────────┘
       │ Role authorized
       ▼
┌──────────────────────────────────────┐
│Controller: luggageController.addLuggage│
│                                       │
│ 1. Validate input                     │
│ 2. Sanitize data                      │
│ 3. Check duplicates                   │
│ 4. Save to DB                         │
│ 5. Return response                    │
└──────┬───────────────────────────────┘
       │
       ▼
┌─────────────┐
│Client       │──────► Success response
└─────────────┘
```

---

## 6. Database Row Level Security

```
SUPABASE RLS POLICIES:

┌─────────────────────────────────────────────────────┐
│ Table: luggage_logs                                  │
├─────────────────────────────────────────────────────┤
│                                                      │
│ Policy 1: "Conductors can manage their trip luggage"│
│   FOR ALL                                            │
│   USING (trip_id = current_setting('app.trip_id'))  │
│                                                      │
│   Effect: Conductor with trip_id='TRIP001' can only │
│           access rows where trip_id='TRIP001'        │
│                                                      │
├─────────────────────────────────────────────────────┤
│                                                      │
│ Policy 2: "Passengers can view their luggage"       │
│   FOR SELECT                                         │
│   USING (passenger_hash =                            │
│          current_setting('app.passenger_hash'))      │
│                                                      │
│   Effect: Passenger can only see their own bags     │
│                                                      │
└─────────────────────────────────────────────────────┘

QUERY EXECUTION:
┌─────────────┐
│Conductor    │ trip_id = 'TRIP001'
└──────┬──────┘
       │ SELECT * FROM luggage_logs
       ▼
┌──────────────────────────────────────┐
│Supabase                               │
│                                       │
│ RLS Applied:                          │
│ SELECT * FROM luggage_logs            │
│ WHERE trip_id = 'TRIP001'             │
│                                       │
│ Returns: Only TRIP001 bags            │
└───────────────────────────────────────┘
```

---

## 7. Component Hierarchy

```
App.jsx
│
├── BrowserRouter
    │
    ├── Route: /
    │   └── PassengerLanding.jsx
    │       ├── Input (PNR)
    │       └── Submit Button
    │
    ├── Route: /track-bag/:pnr
    │   └── PassengerBagStatus.jsx
    │       ├── QRCodeSVG (Display QR)
    │       ├── Bag Status Display
    │       └── Report Issue Button
    │
    ├── Route: /conductor/login
    │   └── ConductorLogin.jsx
    │       ├── Input (Trip ID)
    │       ├── Input (PIN)
    │       └── Login Button
    │
    └── Route: /conductor/dashboard
        └── ConductorDashboard.jsx
            ├── OfflineBadge.jsx
            ├── QRScanner.jsx (Passenger)
            ├── QRScanner.jsx (Luggage)
            ├── Sync Button
            └── Manifest List
                └── Luggage Item (map)
```

---

## 8. Security Layers

```
┌─────────────────────────────────────────────────────┐
│ Layer 7: Application Security                        │
│ - Input Sanitization (validator)                     │
│ - XSS Prevention                                     │
│ - CSRF Protection                                    │
└─────────────────────────────────────────────────────┘
                        │
┌─────────────────────────────────────────────────────┐
│ Layer 6: Authentication & Authorization              │
│ - JWT Tokens                                         │
│ - Role-Based Access Control                          │
│ - Token Expiry                                       │
└─────────────────────────────────────────────────────┘
                        │
┌─────────────────────────────────────────────────────┐
│ Layer 5: API Security                                │
│ - Rate Limiting (5 req/min)                          │
│ - CORS Whitelist                                     │
│ - Security Headers                                   │
└─────────────────────────────────────────────────────┘
                        │
┌─────────────────────────────────────────────────────┐
│ Layer 4: Data Security                               │
│ - HMAC-Signed QR Codes                               │
│ - Row Signatures (Offline Sync)                      │
│ - bcrypt Password Hashing                            │
└─────────────────────────────────────────────────────┘
                        │
┌─────────────────────────────────────────────────────┐
│ Layer 3: Database Security                           │
│ - Row Level Security (RLS)                           │
│ - Parameterized Queries                              │
│ - UUID IDs (No Enumeration)                          │
└─────────────────────────────────────────────────────┘
                        │
┌─────────────────────────────────────────────────────┐
│ Layer 2: Network Security                            │
│ - HTTPS/TLS                                          │
│ - Secure Headers                                     │
│ - Certificate Pinning                                │
└─────────────────────────────────────────────────────┘
                        │
┌─────────────────────────────────────────────────────┐
│ Layer 1: Infrastructure Security                     │
│ - Supabase Security                                  │
│ - Cloud Provider Security                            │
│ - DDoS Protection                                    │
└─────────────────────────────────────────────────────┘
```

---

## 9. Data Flow: Complete Journey

```
1. PASSENGER BOOKS TICKET
   └─► Admin adds to passengers table

2. PASSENGER ARRIVES AT BUS
   └─► Opens app → Enters PNR
       └─► Gets JWT token
           └─► Views QR code

3. CONDUCTOR CHECKS IN LUGGAGE
   └─► Scans passenger QR
       └─► Verifies HMAC signature
           └─► Scans luggage tag
               └─► Saves to DB (online) or SQLite (offline)
                   └─► Status: CHECKED_IN

4. BUS TRAVELS (OFFLINE)
   └─► Conductor device loses network
       └─► All scans saved to SQLite
           └─► Each row signed with HMAC

5. BUS REACHES DESTINATION (ONLINE)
   └─► Network restored
       └─► Conductor clicks "Sync"
           └─► Backend verifies signatures
               └─► Valid rows → Supabase
               └─► Tampered rows → Rejected

6. PASSENGER CHECKS STATUS
   └─► Opens app → Views bag status
       └─► Status: UNLOADED

7. PASSENGER REPORTS ISSUE (IF ANY)
   └─► Clicks "Report Issue"
       └─► Issue saved to issues table
           └─► Admin notified
```

---

## 10. Deployment Architecture

```
┌─────────────────────────────────────────────────────┐
│                    USERS                             │
│              (Browsers/Mobile)                       │
└──────────────────────┬──────────────────────────────┘
                       │ HTTPS
                       ▼
┌─────────────────────────────────────────────────────┐
│              CDN (Vercel Edge Network)               │
│              - Static Assets                         │
│              - React Build                           │
└──────────────────────┬──────────────────────────────┘
                       │
                       ▼
┌─────────────────────────────────────────────────────┐
│           API Gateway (Railway/Render)               │
│           - Node.js + Express                        │
│           - JWT Middleware                           │
│           - Rate Limiting                            │
└──────────────────────┬──────────────────────────────┘
                       │
           ┌───────────┴───────────┐
           │                       │
           ▼                       ▼
┌──────────────────┐    ┌──────────────────┐
│  Supabase Cloud  │    │  Local SQLite    │
│  - PostgreSQL    │    │  (Conductor      │
│  - Backups       │    │   Device)        │
│  - Monitoring    │    │                  │
└──────────────────┘    └──────────────────┘
```

---

**End of Architecture Diagrams**
