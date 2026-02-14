# 👋 START HERE - Complete Beginner's Guide

**Never built a web app before? No problem!** This guide will walk you through everything step-by-step.

---

## 🎯 What You're Building

A **Smart Luggage Tracking System** for buses. Think of it like:
- **For Conductors:** A tool to scan and track passenger bags
- **For Passengers:** A way to see where their bag is

---

## 📋 What You Need

### 1. Software to Install (Free)
- **Node.js** (v18+) - [Download here](https://nodejs.org/)
- **VS Code** - [Download here](https://code.visualstudio.com/)
- **Git** (optional) - [Download here](https://git-scm.com/)

### 2. Online Accounts (Free)
- **Supabase** - [Sign up here](https://supabase.com)
  - This is your cloud database
  - Free tier is enough for testing

---

## 🚀 Step-by-Step Setup

### Step 1: Check Node.js Installation
Open Command Prompt (Windows) or Terminal (Mac/Linux) and type:
```bash
node --version
```
You should see something like `v18.0.0` or higher.

---

### Step 2: Open the Project
1. Open VS Code
2. Click `File` → `Open Folder`
3. Select the `bustag` folder
4. You should see all the files in the left sidebar

---

### Step 3: Install Dependencies

**What are dependencies?**  
Think of them as "ingredients" your app needs to work.

**How to install:**
1. In VS Code, click `Terminal` → `New Terminal`
2. Run the setup script:
   ```bash
   setup.bat
   ```
3. Wait 2-3 minutes while it installs everything

**What just happened?**
- Installed backend packages (Express, JWT, etc.)
- Installed frontend packages (React, Tailwind, etc.)

---

### Step 4: Setup Supabase (Your Cloud Database)

**Why Supabase?**  
It's like having a database in the cloud that both your backend and frontend can talk to.

**Steps:**
1. Go to [supabase.com](https://supabase.com)
2. Click "Start your project"
3. Sign up with GitHub or email
4. Click "New Project"
5. Fill in:
   - Name: `smart-luggage`
   - Database Password: (create a strong password)
   - Region: (choose closest to you)
6. Click "Create new project"
7. Wait 2 minutes for setup

**Get your credentials:**
1. In Supabase dashboard, click "Settings" (gear icon)
2. Click "API"
3. Copy these values:
   - `Project URL` (looks like: https://xxx.supabase.co)
   - `anon public` key (starts with: eyJhbGc...)
   - `service_role` key (starts with: eyJhbGc...)

---

### Step 5: Create Database Tables

**What are tables?**  
Think of them as Excel spreadsheets in your database.

**Steps:**
1. In Supabase dashboard, click "SQL Editor" (left sidebar)
2. Click "New query"
3. Open `database/schema.sql` in VS Code
4. Copy ALL the text
5. Paste into Supabase SQL Editor
6. Click "Run" (bottom right)
7. You should see "Success. No rows returned"

**What just happened?**
- Created 4 tables: conductors, passengers, luggage_logs, issues
- Added security rules (RLS policies)
- Created indexes for speed

---

### Step 6: Add Test Data

**Why test data?**  
So you can test the app without creating real accounts.

**Steps:**
1. In Supabase SQL Editor, click "New query"
2. Open `database/test-data.sql` in VS Code
3. Copy ALL the text
4. Paste into Supabase SQL Editor
5. Click "Run"

**What you just created:**
- Test conductor (Trip ID: `TRIP001`, PIN: `1234`)
- Test passengers (PNR: `PNR12345`, etc.)

---

### Step 7: Generate Secrets

**What are secrets?**  
Random strings that keep your app secure (like passwords).

**Steps:**
1. In VS Code terminal, type:
   ```bash
   cd server
   node generate-secrets.js
   ```
2. You'll see 3 long random strings
3. Copy them (you'll need them next)

---

### Step 8: Configure Backend

**Steps:**
1. In VS Code, open `server/.env.example`
2. Right-click → "Copy"
3. Right-click in `server` folder → "Paste"
4. Rename the copy to `.env` (remove `.example`)
5. Open `server/.env`
6. Fill in the values:

```env
SUPABASE_URL=https://xxx.supabase.co          ← From Step 4
SUPABASE_SERVICE_ROLE_KEY=eyJhbGc...          ← From Step 4
JWT_SECRET=abc123...                          ← From Step 7 (first one)
SYNC_TOKEN=def456...                          ← From Step 7 (second one)
TRIP_SECRET=ghi789...                         ← From Step 7 (third one)
LOCAL_DB_PATH=./local.db
PORT=5000
```

7. Save the file (Ctrl+S or Cmd+S)

---

### Step 9: Configure Frontend

**Steps:**
1. In VS Code, open `client/.env.example`
2. Right-click → "Copy"
3. Right-click in `client` folder → "Paste"
4. Rename the copy to `.env`
5. Open `client/.env`
6. Fill in:

```env
VITE_API_URL=http://localhost:5000/api
VITE_PUBLIC_SUPABASE_URL=https://xxx.supabase.co    ← From Step 4
VITE_PUBLIC_SUPABASE_ANON_KEY=eyJhbGc...            ← From Step 4 (anon key)
```

7. Save the file

---

### Step 10: Start the Backend

**Steps:**
1. In VS Code terminal, make sure you're in `server` folder:
   ```bash
   cd server
   ```
2. Start the server:
   ```bash
   npm run dev
   ```
3. You should see:
   ```
   ✅ SQLite initialized
   🚀 Server running on port 5000
   ```

**Keep this terminal open!** The backend needs to keep running.

---

### Step 11: Start the Frontend

**Steps:**
1. In VS Code, open a NEW terminal (click the `+` icon)
2. Go to client folder:
   ```bash
   cd client
   ```
3. Start the frontend:
   ```bash
   npm run dev
   ```
4. You should see:
   ```
   Local: http://localhost:5173/
   ```

**Keep this terminal open too!**

---

### Step 12: Test the App

**Test Passenger Interface:**
1. Open browser: http://localhost:5173/
2. Enter PNR: `PNR12345`
3. Click "Track Bag"
4. You should see a QR code!

**Test Conductor Interface:**
1. Open browser: http://localhost:5173/conductor/login
2. Enter:
   - Trip ID: `TRIP001`
   - PIN: `1234`
3. Click "Login"
4. You should see the dashboard!

---

## 🎉 Success!

You now have a working Smart Luggage System!

---

## 🤔 Common Problems

### "npm: command not found"
**Fix:** Install Node.js from [nodejs.org](https://nodejs.org/)

### "Port 5000 already in use"
**Fix:** Change `PORT=5000` to `PORT=5001` in `server/.env`

### "Cannot connect to database"
**Fix:** Check your Supabase credentials in `.env` files

### "Module not found"
**Fix:** Run `npm install` in both `server` and `client` folders

### "CORS error"
**Fix:** Make sure backend is running on port 5000

---

## 📚 What to Learn Next

Now that it's working, learn how it works:

1. **[ARCHITECTURE.md](ARCHITECTURE.md)** - How the system is designed
2. **[SECURITY.md](SECURITY.md)** - How security works
3. **[API_TESTING.md](API_TESTING.md)** - How to test the API

---

## 🆘 Still Stuck?

1. Check [QUICKSTART.md](QUICKSTART.md) for more details
2. Read [INDEX.md](INDEX.md) to find specific topics
3. Review the error message carefully
4. Google the error message

---

## 🎓 Understanding the Code

### Backend (server/)
- `server.js` - Main entry point
- `routes/apiRoutes.js` - All API endpoints
- `controllers/` - Business logic
- `config/` - Database connections

### Frontend (client/)
- `src/App.jsx` - Main router
- `src/pages/` - Different pages
- `src/components/` - Reusable UI parts

### Database (database/)
- `schema.sql` - Table structure
- `test-data.sql` - Sample data

---

## 🔧 Making Changes

### Change Conductor PIN
1. Open Supabase dashboard
2. Go to "Table Editor"
3. Click "conductors" table
4. Edit the row
5. Generate new hash: [bcrypt generator](https://bcrypt-generator.com/)

### Add New Passenger
1. Open Supabase dashboard
2. Go to "Table Editor"
3. Click "passengers" table
4. Click "Insert row"
5. Fill in details

### Change Colors
1. Open `client/src/pages/ConductorDashboard.jsx`
2. Find `bg-gray-900` (background color)
3. Change to `bg-blue-900` (or any Tailwind color)
4. Save and refresh browser

---

## 📱 Testing on Phone

1. Find your computer's IP address:
   - Windows: `ipconfig` in Command Prompt
   - Mac: System Preferences → Network
2. Change `client/.env`:
   ```env
   VITE_API_URL=http://YOUR_IP:5000/api
   ```
3. Open on phone: `http://YOUR_IP:5173`

---

## 🚀 Next Steps

Once you're comfortable:
1. Read [DEPLOYMENT.md](DEPLOYMENT.md) to deploy online
2. Customize the UI colors and text
3. Add more features
4. Share with friends!

---

**Congratulations on building your first full-stack app! 🎉**
