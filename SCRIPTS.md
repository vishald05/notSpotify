# notSpotify Development Scripts

## Backend Scripts

### Install dependencies
```powershell
cd backend
npm install
```

### Start development server with auto-reload
```powershell
npm run dev
```

### Start production server
```powershell
npm start
```

### Test API endpoint
```powershell
curl http://localhost:5000/health
```

## Frontend Scripts

### Install dependencies
```powershell
cd frontend
npm install
```

### Start development server
```powershell
npm run dev
```

### Build for production
```powershell
npm run build
```

### Preview production build
```powershell
npm run preview
```

## Database Scripts

### Start MongoDB (Windows)
```powershell
mongod
```

### Connect to MongoDB shell
```powershell
mongosh
```

### View databases
```javascript
show dbs
```

### Use notSpotify database
```javascript
use notspotify
```

### View collections
```javascript
show collections
```

### View all users
```javascript
db.users.find().pretty()
```

### View all songs
```javascript
db.songs.find().pretty()
```

### Clear all data (caution!)
```javascript
db.users.deleteMany({})
db.songs.deleteMany({})
db.playlists.deleteMany({})
db.playhistories.deleteMany({})
```

## Full Stack Development

### Terminal 1 - MongoDB
```powershell
mongod
```

### Terminal 2 - Backend
```powershell
cd backend
npm run dev
```

### Terminal 3 - Frontend
```powershell
cd frontend
npm run dev
```

## Production Deployment

### Build frontend
```powershell
cd frontend
npm run build
```

### Test backend in production mode
```powershell
cd backend
$env:NODE_ENV="production"
npm start
```

## Useful Commands

### Check if ports are in use
```powershell
# Check port 5000 (backend)
netstat -ano | findstr :5000

# Check port 3000 (frontend)
netstat -ano | findstr :3000
```

### Kill process on port
```powershell
# Kill process on port 5000
Stop-Process -Id (Get-NetTCPConnection -LocalPort 5000).OwningProcess -Force
```

### View application logs
```powershell
# Backend logs are in terminal where you ran npm run dev
# Frontend logs are in browser console
```

## Environment Setup

### Create environment files
```powershell
# Backend
cd backend
cp .env.example .env

# Frontend
cd frontend
cp .env.example .env
```

### Verify Node and npm versions
```powershell
node --version  # Should be v16+
npm --version   # Should be v7+
```

### Clean install (if issues)
```powershell
# Backend
cd backend
rm -r node_modules
rm package-lock.json
npm install

# Frontend
cd frontend
rm -r node_modules
rm package-lock.json
npm install
```

## Git Commands

### Initialize repository
```powershell
git init
git add .
git commit -m "Initial commit: notSpotify music streaming app"
```

### Create .gitignore
```powershell
# Already included in project
# backend/.gitignore
# frontend/.gitignore
```

### Push to GitHub
```powershell
git remote add origin <your-repo-url>
git branch -M main
git push -u origin main
```
