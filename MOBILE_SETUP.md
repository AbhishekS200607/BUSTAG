# 📱 Mobile Access Setup Guide

## Option 1: Using ngrok (Recommended)

### 1. Install ngrok
Download from: https://ngrok.com/download

### 2. Start Backend Server
```bash
cd server
npm run dev
```

### 3. Create Tunnel for Backend
```bash
ngrok http 5000
```
You'll get a URL like: `https://abc123.ngrok.io`

### 4. Update Client .env
```env
VITE_API_URL=https://abc123.ngrok.io/api
VITE_PUBLIC_SUPABASE_URL=https://xpnctjvamypirbvcwkpq.supabase.co
VITE_PUBLIC_SUPABASE_ANON_KEY=sb_publishable_xTYpGwVEYg8kXVoZK9yJ7Q_Q0uC7GTb
```

### 5. Start Frontend
```bash
cd client
npm run dev
```

### 6. Create Tunnel for Frontend
Open new terminal:
```bash
ngrok http 5173
```
You'll get a URL like: `https://xyz789.ngrok.io`

### 7. Access on Phone
Open the frontend ngrok URL on your phone browser

---

## Option 2: Using Local Network (Same WiFi)

### 1. Find Your Computer's IP
**Windows:**
```bash
ipconfig
```
Look for "IPv4 Address" (e.g., 192.168.1.100)

**Mac/Linux:**
```bash
ifconfig
```

### 2. Update Client .env
```env
VITE_API_URL=http://192.168.1.100:5000/api
VITE_PUBLIC_SUPABASE_URL=https://xpnctjvamypirbvcwkpq.supabase.co
VITE_PUBLIC_SUPABASE_ANON_KEY=sb_publishable_xTYpGwVEYg8kXVoZK9yJ7Q_Q0uC7GTb
```

### 3. Update Vite Config
Edit `client/vite.config.js`:
```js
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  server: {
    host: '0.0.0.0',
    port: 5173
  }
})
```

### 4. Start Servers
```bash
# Terminal 1 - Backend
cd server
npm run dev

# Terminal 2 - Frontend
cd client
npm run dev
```

### 5. Access on Phone
Make sure phone is on same WiFi, then open:
```
http://192.168.1.100:5173
```

---

## Option 3: Using Cloudflare Tunnel (Free)

### 1. Install Cloudflare Tunnel
```bash
npm install -g cloudflared
```

### 2. Start Backend
```bash
cd server
npm run dev
```

### 3. Create Backend Tunnel
```bash
cloudflared tunnel --url http://localhost:5000
```

### 4. Update Client .env with tunnel URL

### 5. Start Frontend and Create Tunnel
```bash
cd client
npm run dev

# In another terminal
cloudflared tunnel --url http://localhost:5173
```

---

## Troubleshooting

### CORS Error
- Make sure server.js has `origin: true` in CORS config
- Restart backend server after changes

### Connection Refused
- Check firewall settings
- Ensure both devices on same network (for Option 2)
- Verify IP address is correct

### Login Not Working
- Clear browser cache and localStorage
- Check browser console for errors
- Verify API_URL in .env is correct

---

## Quick Test

After setup, test the API:
```bash
curl https://your-ngrok-url.ngrok.io/health
```

Should return: `{"status":"OK"}`
