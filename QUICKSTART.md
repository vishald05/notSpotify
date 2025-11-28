# Quick Start Guide

## 🚀 Running the Application Locally

### Prerequisites
- Node.js v16+
- MongoDB running locally
- Google Drive API credentials configured

### Step 1: Start MongoDB
```powershell
# Start MongoDB service
mongod
```

### Step 2: Start Backend (Terminal 1)
```powershell
cd backend
npm install
cp .env.example .env
# Edit .env with your credentials
npm run dev
```

Backend will run on: http://localhost:5000

### Step 3: Start Frontend (Terminal 2)
```powershell
cd frontend
npm install
cp .env.example .env
# Edit .env
npm run dev
```

Frontend will run on: http://localhost:3000

### Step 4: Create Your First Account
1. Open http://localhost:3000
2. Click "Sign Up"
3. Create account
4. Start uploading music!

## 📝 Quick Google Drive Setup

1. Go to https://console.cloud.google.com/
2. Create new project
3. Enable Google Drive API
4. Create OAuth 2.0 Client ID
5. Add redirect URI: http://localhost:5000/auth/google/callback
6. Get refresh token from: https://developers.google.com/oauthplayground/
   - Select Drive API v3 → drive.readonly
   - Exchange code for tokens
7. Add credentials to backend/.env

## 🎵 Upload Your First Song

1. Upload MP3/WAV/FLAC to Google Drive
2. Right-click file → Get link → Anyone with link
3. Copy file ID from URL: `https://drive.google.com/file/d/FILE_ID_HERE/view`
4. In notSpotify, click Upload
5. Paste file ID and add song details
6. Click Upload Song
7. Go to Songs and play!

## 🔧 Common Issues

**Backend won't connect to MongoDB:**
- Check MongoDB is running: `mongod --version`
- Verify MONGO_URI in .env

**Frontend can't reach backend:**
- Check backend is running on port 5000
- Verify VITE_API_URL in frontend/.env

**Songs won't play:**
- Ensure Google Drive file has public access
- Check browser console for errors
- Verify file ID is correct

## 🌐 Environment Variables

### Backend (.env)
```env
MONGO_URI=mongodb://localhost:27017/notspotify
JWT_SECRET=your_secret_key_here
PORT=5000
GOOGLE_CLIENT_ID=your_client_id
GOOGLE_CLIENT_SECRET=your_client_secret
GOOGLE_REFRESH_TOKEN=your_refresh_token
FRONTEND_URL=http://localhost:3000
```

### Frontend (.env)
```env
VITE_API_URL=http://localhost:5000/api
```

## 🎯 Test the Application

1. Register a new account
2. Upload a song using Google Drive file ID
3. Play the song from Songs page
4. Create a playlist
5. Add songs to playlist
6. Test playback controls (play, pause, skip, volume)
7. Log out and log back in - playback should resume

## 📱 Mobile Testing

Open http://your-local-ip:3000 on your phone (same network):
1. Find your IP: `ipconfig` (Windows) or `ifconfig` (Mac/Linux)
2. Update FRONTEND_URL in backend/.env
3. Open on phone browser

---

Need help? Check the main README.md for detailed documentation.
