# 📋 Setup Checklist for notSpotify

## ✅ Prerequisites

- [ ] Node.js v16+ installed
  - Check: `node --version`
- [ ] MongoDB installed and running
  - Check: `mongod --version`
- [ ] npm or yarn installed
  - Check: `npm --version`
- [ ] Git installed (optional)
  - Check: `git --version`

## ✅ Google Drive API Setup

- [ ] Created Google Cloud Platform account
- [ ] Created new project in GCP Console
- [ ] Enabled Google Drive API
- [ ] Created OAuth 2.0 Client ID
- [ ] Added redirect URI: `http://localhost:5000/auth/google/callback`
- [ ] Downloaded client ID and client secret
- [ ] Generated refresh token from OAuth Playground
  - URL: https://developers.google.com/oauthplayground/
  - Scope: `https://www.googleapis.com/auth/drive.readonly`

## ✅ Backend Setup

- [ ] Navigated to backend folder
  ```powershell
  cd backend
  ```
- [ ] Installed dependencies
  ```powershell
  npm install
  ```
- [ ] Created .env file
  ```powershell
  cp .env.example .env
  ```
- [ ] Configured .env with:
  - [ ] MONGO_URI (MongoDB connection string)
  - [ ] JWT_SECRET (random secret key)
  - [ ] PORT (5000)
  - [ ] GOOGLE_CLIENT_ID
  - [ ] GOOGLE_CLIENT_SECRET
  - [ ] GOOGLE_REFRESH_TOKEN
  - [ ] FRONTEND_URL (http://localhost:3000)

- [ ] Started MongoDB
  ```powershell
  mongod
  ```
- [ ] Started backend server
  ```powershell
  npm run dev
  ```
- [ ] Verified backend is running
  - [ ] Visit: http://localhost:5000
  - [ ] Should see welcome message

## ✅ Frontend Setup

- [ ] Navigated to frontend folder
  ```powershell
  cd frontend
  ```
- [ ] Installed dependencies
  ```powershell
  npm install
  ```
- [ ] Created .env file
  ```powershell
  cp .env.example .env
  ```
- [ ] Configured .env with:
  - [ ] VITE_API_URL=http://localhost:5000/api

- [ ] Started frontend dev server
  ```powershell
  npm run dev
  ```
- [ ] Verified frontend is running
  - [ ] Visit: http://localhost:3000
  - [ ] Should see login page

## ✅ Application Testing

### User Registration
- [ ] Opened http://localhost:3000
- [ ] Clicked "Sign Up"
- [ ] Filled in:
  - [ ] Username (min 3 characters)
  - [ ] Email (valid format)
  - [ ] Password (min 6 characters)
- [ ] Successfully created account
- [ ] Redirected to dashboard

### Upload First Song
- [ ] Uploaded audio file to Google Drive
- [ ] Set file sharing to "Anyone with the link"
- [ ] Copied file ID from Drive URL
- [ ] Clicked "Upload" in sidebar
- [ ] Filled in song details:
  - [ ] Title
  - [ ] Artist
  - [ ] Drive File ID
- [ ] Successfully uploaded song metadata
- [ ] Redirected to Songs page

### Play Music
- [ ] Saw song in Songs list
- [ ] Clicked play button
- [ ] Music started playing
- [ ] Bottom player bar appeared
- [ ] Tested controls:
  - [ ] Play/Pause works
  - [ ] Volume control works
  - [ ] Seek bar works
  - [ ] Skip forward/back works

### Create Playlist
- [ ] Clicked "Playlists" in sidebar
- [ ] Clicked "Create Playlist"
- [ ] Entered playlist name
- [ ] Successfully created playlist
- [ ] Clicked on playlist
- [ ] Clicked "Add Songs"
- [ ] Added song to playlist
- [ ] Song appeared in playlist

### Test Playback Sync
- [ ] Played a song for 30+ seconds
- [ ] Noted current position
- [ ] Logged out
- [ ] Logged back in
- [ ] Checked if last position was saved
- [ ] Verified song can resume from saved position

### Mobile Testing (Optional)
- [ ] Found local IP address
  ```powershell
  ipconfig
  ```
- [ ] Opened http://YOUR_IP:3000 on mobile device
- [ ] Tested responsive layout
- [ ] Tested music playback on mobile
- [ ] Verified player controls work on mobile

## ✅ Deployment (Optional)

### Backend Deployment
- [ ] Created account on Render/Railway
- [ ] Created new web service
- [ ] Connected GitHub repository
- [ ] Set environment variables
- [ ] Deployed successfully
- [ ] Tested API endpoints

### Frontend Deployment
- [ ] Created account on Vercel/Netlify
- [ ] Imported project
- [ ] Set build command: `npm run build`
- [ ] Set output directory: `dist`
- [ ] Set environment variable: VITE_API_URL
- [ ] Deployed successfully
- [ ] Tested production app

### Database Deployment
- [ ] Created MongoDB Atlas account
- [ ] Created cluster
- [ ] Added database user
- [ ] Whitelisted IP addresses
- [ ] Got connection string
- [ ] Updated backend MONGO_URI
- [ ] Tested connection

## 🎉 Final Verification

- [ ] Can register new users
- [ ] Can login existing users
- [ ] Can upload songs via Drive ID
- [ ] Can play songs without downloading
- [ ] Can create and manage playlists
- [ ] Can add/remove songs from playlists
- [ ] Playback progress saves automatically
- [ ] Can resume playback after logout
- [ ] Player controls all work
- [ ] Search functionality works
- [ ] Responsive on mobile devices
- [ ] No console errors

## 🐛 Common Issues & Solutions

### Backend won't start
- **Issue**: Port 5000 already in use
- **Solution**: Kill process on port or use different port
  ```powershell
  Stop-Process -Id (Get-NetTCPConnection -LocalPort 5000).OwningProcess -Force
  ```

### MongoDB connection error
- **Issue**: Can't connect to MongoDB
- **Solution**: Ensure MongoDB is running
  ```powershell
  mongod
  ```

### Frontend can't reach backend
- **Issue**: Network error or CORS
- **Solution**: 
  - Check VITE_API_URL in frontend/.env
  - Check FRONTEND_URL in backend/.env
  - Verify backend is running on port 5000

### Songs won't play
- **Issue**: Google Drive file not accessible
- **Solution**: 
  - Verify file sharing is set to "Anyone with the link"
  - Check Drive API credentials in backend/.env
  - Verify file ID is correct

### Playback not syncing
- **Issue**: Progress not saving
- **Solution**: 
  - Check if logged in
  - Verify backend API is accessible
  - Check browser console for errors

## 📞 Need Help?

- Check README.md for detailed documentation
- Check QUICKSTART.md for setup guide
- Check browser console for errors
- Check backend terminal for errors
- Review .env configuration

---

**Once all items are checked, your notSpotify app is ready! 🎵**
