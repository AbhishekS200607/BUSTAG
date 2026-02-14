# API Testing Guide

## Test with cURL or Postman

### 1. Conductor Login
```bash
curl -X POST http://localhost:5000/api/auth/conductor/login \
  -H "Content-Type: application/json" \
  -d '{
    "pin": "1234",
    "tripId": "TRIP001"
  }'
```

**Response:**
```json
{
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "role": "conductor",
  "trip_id": "TRIP001"
}
```

---

### 2. Add Luggage (Conductor)
```bash
curl -X POST http://localhost:5000/api/luggage/add \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_CONDUCTOR_TOKEN" \
  -d '{
    "bagQrId": "BAG001",
    "passengerToken": {
      "token": "abc123...",
      "timestamp": 1234567890,
      "pnr": "PNR12345",
      "seat": "A12"
    },
    "tripId": "TRIP001",
    "isOffline": false
  }'
```

---

### 3. Get Manifest (Conductor)
```bash
curl -X GET http://localhost:5000/api/luggage/manifest/TRIP001 \
  -H "Authorization: Bearer YOUR_CONDUCTOR_TOKEN"
```

---

### 4. Sync Offline Data (Conductor)
```bash
curl -X POST http://localhost:5000/api/luggage/sync \
  -H "Authorization: Bearer YOUR_CONDUCTOR_TOKEN"
```

---

### 5. Passenger Token Generation
```bash
curl -X POST http://localhost:5000/api/auth/passenger/token \
  -H "Content-Type: application/json" \
  -d '{
    "pnr": "PNR12345"
  }'
```

---

### 6. Get Passenger QR (Passenger)
```bash
curl -X GET http://localhost:5000/api/passenger/qr/PNR12345 \
  -H "Authorization: Bearer YOUR_PASSENGER_TOKEN"
```

---

### 7. Get Bag Status (Passenger)
```bash
curl -X GET http://localhost:5000/api/passenger/bag-status/UUID \
  -H "Authorization: Bearer YOUR_PASSENGER_TOKEN"
```

---

### 8. Report Issue (Passenger)
```bash
curl -X POST http://localhost:5000/api/passenger/report-issue \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_PASSENGER_TOKEN" \
  -d '{
    "ticketId": "UUID",
    "issue": "Bag not found at destination"
  }'
```

---

## Testing Security

### Test Rate Limiting
```bash
# Send 10 requests rapidly (should block after 5)
for i in {1..10}; do
  curl -X POST http://localhost:5000/api/auth/passenger/token \
    -H "Content-Type: application/json" \
    -d '{"pnr": "PNR12345"}'
done
```

### Test Role Protection
```bash
# Try conductor endpoint with passenger token (should 403)
curl -X POST http://localhost:5000/api/luggage/add \
  -H "Authorization: Bearer PASSENGER_TOKEN" \
  -d '{}'
```

### Test Invalid Token
```bash
# Use expired/invalid token (should 401)
curl -X GET http://localhost:5000/api/luggage/manifest/TRIP001 \
  -H "Authorization: Bearer invalid_token"
```

---

## Postman Collection

Import this JSON:

```json
{
  "info": {
    "name": "Smart Luggage API",
    "schema": "https://schema.getpostman.com/json/collection/v2.1.0/collection.json"
  },
  "item": [
    {
      "name": "Auth",
      "item": [
        {
          "name": "Conductor Login",
          "request": {
            "method": "POST",
            "url": "{{baseUrl}}/auth/conductor/login",
            "body": {
              "mode": "raw",
              "raw": "{\"pin\":\"1234\",\"tripId\":\"TRIP001\"}"
            }
          }
        }
      ]
    }
  ],
  "variable": [
    {
      "key": "baseUrl",
      "value": "http://localhost:5000/api"
    }
  ]
}
```
