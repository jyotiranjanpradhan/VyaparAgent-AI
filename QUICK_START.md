# VyaparAgent AI - Quick Start Guide

## 🚀 5-Minute Setup

### Step 1: Prerequisites Check

```bash
node --version  # Should be 18+
npm --version   # Should be 8+
mysql --version # Should be 8.0+
```

### Step 2: Database Setup

```bash
# Create database
mysql -u root -p -e "CREATE DATABASE vyaparagent_ai;"
```

### Step 3: Environment Configuration

Create `server/.env`:

```env
DATABASE_URL="mysql://root:password@localhost:3306/vyaparagent_ai"
GEMINI_API_KEY="your_key_here"
PORT=5000
NODE_ENV=development
FRONTEND_URL=http://localhost:5173
```

### Step 4: Install & Migrate

```bash
npm install
npm run install-all
cd server
npx prisma migrate dev --name init
npx prisma db seed
cd ..
```

### Step 5: Run

```bash
npm run dev
```

Open: http://localhost:5173

## 📝 Key Commands

```bash
# Install all dependencies
npm run install-all

# Start dev servers
npm run dev

# Build for production
npm run build

# Database migration
cd server && npx prisma migrate dev

# Database seed
cd server && npx prisma db seed

# View database UI
cd server && npx prisma studio
```

## 🔑 Getting Gemini API Key

1. Go to: https://ai.google.dev
2. Click "Get API Key"
3. Create new key in Google Cloud
4. Copy & paste into `server/.env` as `GEMINI_API_KEY`

## 🐛 Common Issues

| Issue | Solution |
|-------|----------|
| Port 5000 in use | Change PORT in server/.env |
| MySQL not running | Start MySQL service |
| Database connection error | Check DATABASE_URL credentials |
| Gemini API errors | Verify API key validity |
| Node modules issues | Delete node_modules, run npm install |

## 📊 Testing the AI Agent

### Via Browser Console

1. Open http://localhost:5173/dashboard
2. Go to Operations Console
3. Try: "Need 10 rice bags"

### Via API

```bash
curl -X POST http://localhost:5000/api/agent/process \
  -H "Content-Type: application/json" \
  -d '{"prompt":"Check inventory for cement"}'
```

## 📁 Important Files

- `server/.env` - Backend config
- `server/prisma/schema.prisma` - Database schema
- `server/src/agents/businessAgent.js` - AI logic
- `client/src/pages/OperationsConsole.jsx` - Main UI
- `client/src/services/api.js` - API client

## 🎯 Next Steps

1. ✅ Complete setup
2. 📝 Add more sample data
3. 🎨 Customize branding
4. 🔌 Connect real Gemini API
5. 🚀 Deploy to production

---

**Happy automating! 🤖**
