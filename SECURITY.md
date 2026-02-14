# 🔐 Security Implementation Guide

## Critical Security Measures

### 1. Secret Management

**NEVER expose these in frontend:**
- SUPABASE_SERVICE_ROLE_KEY
- JWT_SECRET
- SYNC_TOKEN
- TRIP_SECRET

**Backend only (.env):**
```env
SUPABASE_SERVICE_ROLE_KEY=your_key
JWT_SECRET=min_32_chars
SYNC_TOKEN=min_32_chars
TRIP_SECRET=min_32_chars
```

**Frontend only (.env):**
```env
VITE_PUBLIC_SUPABASE_ANON_KEY=anon_key_only
```

---

### 2. QR Code Security

**Problem:** QR codes can be photographed and cloned.

**Solution:** HMAC-signed tokens with expiry

```javascript
// Generate (Backend)
const token = HMAC_SHA256(pnr + seat + trip_id, TRIP_SECRET);
const qr = { token, timestamp, trip_id };

// Verify (Backend)
if (Date.now() - timestamp > 24h) reject();
if (recalculated_token !== token) reject();
```

**Passenger QR contains:**
- ✅ Signed token
- ✅ Timestamp
- ✅ Trip ID
- ❌ NO name, seat, phone (privacy)

---

### 3. Offline Sync Security

**Problem:** Conductor can modify SQLite and inject fake logs.

**Solution:** Row-level signatures

```javascript
// Sign row before saving (Backend)
const signature = HMAC_SHA256(bag_qr_id + timestamp, SYNC_TOKEN);

// Verify during sync (Backend)
if (recalculated_signature !== row.signature) {
  reject_row();
  log_tamper_attempt();
}
```

---

### 4. API Protection

**All conductor endpoints require:**
```javascript
authenticateToken() → requireRole('conductor')
```

**All passenger endpoints have:**
```javascript
rateLimit({ max: 5, windowMs: 60000 })
```

---

### 5. Database Security (RLS)

**Supabase Row Level Security:**

```sql
-- Conductors can only access their trip
CREATE POLICY "trip_isolation"
ON luggage_logs
USING (trip_id = current_setting('app.trip_id'));

-- Passengers can only see their bags
CREATE POLICY "passenger_isolation"
ON luggage_logs
USING (passenger_hash = current_setting('app.passenger_hash'));
```

---

### 6. Input Sanitization

**All user inputs sanitized:**
```javascript
import validator from 'validator';

const clean = validator.escape(userInput);
```

**Prevents:**
- XSS: `<script>alert('hack')</script>`
- SQL Injection (Supabase uses parameterized queries)

---

### 7. ID Security

**❌ Bad:** Sequential IDs
```
/api/bag-status/101
/api/bag-status/102  ← Attacker can enumerate
```

**✅ Good:** UUIDs
```
/api/bag-status/a1b2c3d4-e5f6-7890-abcd-ef1234567890
```

---

### 8. Token Expiry

**JWT tokens expire:**
- Conductor: 12 hours
- Passenger: 24 hours

**QR tokens expire:**
- 24 hours from generation

---

### 9. HTTPS Only (Production)

**Force HTTPS:**
```javascript
app.use((req, res, next) => {
  if (req.header('x-forwarded-proto') !== 'https') {
    return res.redirect(`https://${req.header('host')}${req.url}`);
  }
  next();
});
```

---

### 10. Security Headers

```javascript
res.setHeader('X-Content-Type-Options', 'nosniff');
res.setHeader('X-Frame-Options', 'DENY');
res.setHeader('X-XSS-Protection', '1; mode=block');
```

---

## Attack Scenarios & Defenses

### Scenario 1: QR Cloning
**Attack:** Passenger shows QR, someone photographs it.  
**Defense:** HMAC signature + 24h expiry. Cloned QR expires.

### Scenario 2: Offline Data Tampering
**Attack:** Conductor modifies SQLite to fake unload logs.  
**Defense:** Row signatures verified during sync. Tampered rows rejected.

### Scenario 3: API Enumeration
**Attack:** Attacker tries `/bag-status/1`, `/bag-status/2`...  
**Defense:** UUIDs make enumeration impossible.

### Scenario 4: Role Bypass
**Attack:** Passenger tries to access `/luggage/add`.  
**Defense:** JWT role check rejects non-conductor tokens.

### Scenario 5: Brute Force PNR
**Attack:** Attacker tries random PNRs.  
**Defense:** Rate limiting (5 req/min) + account lockout.

---

## Security Audit Checklist

- [ ] All secrets in `.env` (not hardcoded)
- [ ] Service role key NEVER in frontend
- [ ] JWT tokens expire
- [ ] QR tokens have HMAC + expiry
- [ ] Sync rows have signatures
- [ ] RLS enabled on all tables
- [ ] Rate limiting on passenger endpoints
- [ ] Input sanitization on all user data
- [ ] UUIDs for all IDs
- [ ] HTTPS enforced in production
- [ ] CORS whitelist configured
- [ ] Security headers set

---

## Incident Response

**If secrets are leaked:**
1. Rotate all secrets immediately
2. Revoke all active JWT tokens
3. Force re-login for all users
4. Audit access logs

**If tampered sync detected:**
1. Log conductor ID
2. Flag trip for manual review
3. Reject tampered rows
4. Alert admin

---

## Compliance Notes

**GDPR:**
- Passenger names hashed in luggage_logs
- PII not stored in QR codes
- Right to deletion implemented

**PCI DSS:**
- No payment data stored
- If adding payments, use Stripe/PayPal

---

## Testing Security

```bash
# Test QR expiry
node -e "console.log(Date.now() - (25 * 60 * 60 * 1000))" # 25h old

# Test HMAC verification
# Modify token → Should reject

# Test rate limiting
# Send 10 requests in 1 min → Should block after 5

# Test role bypass
# Use passenger token on conductor endpoint → Should 403
```
