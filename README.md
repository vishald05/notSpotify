# 🎵 notSpotify - Personal Music Streaming Service

A full-stack MERN (MongoDB, Express, React, Node.js) music streaming web application that allows you to upload songs to Google Drive, stream them directly without downloading, maintain playlists, and sync playback state across devices.

![notSpotify](https://img.shields.io/badge/MERN-Stack-green)
![License](https://img.shields.io/badge/license-MIT-blue)

## ✨ Features

- 🎧 **Stream from Google Drive** - Upload audio files to Drive and stream them directly
- 🔐 **User Authentication** - Secure JWT-based authentication
- 📱 **Responsive Design** - Works perfectly on mobile and desktop browsers
- 🎵 **Custom Music Player** - Built-in player with play/pause, skip, shuffle, loop, and volume controls
- 📝 **Playlist Management** - Create, edit, and delete playlists
- 💾 **Playback Sync** - Resume playback from where you left off on any device
- 🕐 **Recently Played** - Track your listening history
- 🎨 **Modern UI** - Beautiful interface built with TailwindCSS

## 🏗️ Tech Stack

### Frontend
- **React 18** - UI library
- **Vite** - Build tool and dev server
- **TailwindCSS** - Styling
- **Zustand** - State management
- **React Router** - Navigation
- **Axios** - HTTP client
- **Lucide React** - Icons

### Backend
- **Node.js** - Runtime
- **Express.js** - Web framework
- **MongoDB** - Database
- **Mongoose** - ODM
- **JWT** - Authentication
- **Google Drive API** - File streaming
- **bcrypt** - Password hashing

## 📋 Prerequisites

Before you begin, ensure you have the following installed:
- Node.js (v16 or higher)
- MongoDB (v5 or higher)
- npm or yarn
- Google Cloud Platform account (for Drive API)

## 🚀 Getting Started

### 1. Clone the Repository

```bash
git clone <your-repo-url>
cd notSpotify
```

### 2. Set Up Google Drive API

1. Go to [Google Cloud Console](https://console.cloud.google.com/)
2. Create a new project
3. Enable **Google Drive API**
4. Create OAuth 2.0 credentials:
   - Go to "Credentials" → "Create Credentials" → "OAuth client ID"
   - Choose "Web application"
   - Add authorized redirect URI: `http://localhost:5000/auth/google/callback`
5. Download the credentials and note:
   - Client ID
   - Client Secret
6. Generate a refresh token:
   - Use [OAuth 2.0 Playground](https://developers.google.com/oauthplayground/)
   - Select "Drive API v3" → `https://www.googleapis.com/auth/drive.readonly`
   - Exchange authorization code for tokens
   - Copy the refresh token

### 3. Backend Setup

```bash
cd backend

# Install dependencies
npm install

# Create .env file
cp .env.example .env

# Edit .env with your credentials
# nano .env or use your preferred editor
```

**Backend .env Configuration:**
```env
# MongoDB
MONGO_URI=mongodb://localhost:27017/notspotify

# JWT
JWT_SECRET=your_super_secret_jwt_key_change_this_in_production

# Server
PORT=5000
NODE_ENV=development

# Google Drive API
GOOGLE_CLIENT_ID=your_google_client_id
GOOGLE_CLIENT_SECRET=your_google_client_secret
GOOGLE_REFRESH_TOKEN=your_google_refresh_token
GOOGLE_DRIVE_REDIRECT_URI=http://localhost:5000/auth/google/callback

# Frontend URL (for CORS)
FRONTEND_URL=http://localhost:3000
```

**Start MongoDB:**
```bash
# On Windows
mongod

# On macOS/Linux
sudo systemctl start mongod
```

**Start Backend Server:**
```bash
npm run dev
```

The backend will run on `http://localhost:5000`

### 4. Frontend Setup

```bash
cd ../frontend

# Install dependencies
npm install

# Create .env file
cp .env.example .env

# Edit .env
# nano .env
```

**Frontend .env Configuration:**
```env
VITE_API_URL=http://localhost:5000/api
```

**Start Frontend Dev Server:**
```bash
npm run dev
```

The frontend will run on `http://localhost:3000`

## 📱 Usage Guide

### 1. Create an Account
- Navigate to `http://localhost:3000`
- Click "Sign Up"
- Enter username, email, and password
- Click "Create Account"

### 2. Upload a Song

**Prepare your Google Drive file:**
1. Upload an audio file (MP3, WAV, FLAC) to Google Drive
2. Right-click the file → "Get link"
3. Set permissions to "Anyone with the link"
4. Copy the file ID or full URL

**Upload to notSpotify:**
1. Click "Upload" in the sidebar
2. Fill in song details:
   - Song Title
   - Artist Name
   - Google Drive File ID or URL
   - Duration (optional)
3. Click "Upload Song"

### 3. Play Music
- Go to "Songs" to view all your music
- Click the play button on any song
- Use the bottom player controls to:
  - Play/Pause
  - Skip forward/backward
  - Adjust volume
  - Enable shuffle/loop
  - View queue

### 4. Create Playlists
1. Go to "Playlists"
2. Click "Create Playlist"
3. Enter playlist name
4. Click on the playlist to add songs
5. Click "Add Songs" to browse and add tracks

### 5. Playback Sync
- Your playback position is automatically saved every 5 seconds
- When you log in on another device, you can resume from where you left off
- Check "Recently Played" on the dashboard

## 🔌 API Endpoints

### Authentication
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - Login user
- `GET /api/auth/me` - Get current user

### Songs
- `POST /api/songs/upload-metadata` - Upload song metadata
- `GET /api/songs` - Get all songs
- `GET /api/songs/:id` - Get single song
- `GET /api/songs/:id/stream-url` - Get streaming URL
- `PUT /api/songs/:id` - Update song
- `DELETE /api/songs/:id` - Delete song

### Playlists
- `POST /api/playlists` - Create playlist
- `GET /api/playlists` - Get all user playlists
- `GET /api/playlists/:id` - Get single playlist
- `PUT /api/playlists/:id` - Update playlist
- `DELETE /api/playlists/:id` - Delete playlist

### Player
- `POST /api/player/update-progress` - Update playback position
- `GET /api/player/last-session` - Get last playback session
- `POST /api/player/history` - Add to play history
- `GET /api/player/history` - Get play history
- `GET /api/player/recently-played` - Get recently played songs

## 🚢 Deployment

### Backend Deployment (Render/Railway)

1. **Create a new Web Service**
2. **Connect your GitHub repository**
3. **Configure environment variables:**
   - Add all variables from `.env.example`
   - Set `NODE_ENV=production`
4. **Build Command:** `npm install`
5. **Start Command:** `npm start`

### Frontend Deployment (Vercel/Netlify)

1. **Create a new project**
2. **Connect your repository**
3. **Build settings:**
   - Build command: `npm run build`
   - Output directory: `dist`
4. **Environment variables:**
   - `VITE_API_URL` = your backend URL

### MongoDB Atlas (Production Database)

1. Create account at [MongoDB Atlas](https://www.mongodb.com/cloud/atlas)
2. Create a cluster
3. Add database user
4. Whitelist IP addresses (0.0.0.0/0 for all IPs)
5. Get connection string
6. Update `MONGO_URI` in backend environment variables

## 📁 Project Structure

```
notSpotify/
├── backend/
│   ├── config/
│   │   └── database.js
│   ├── middleware/
│   │   └── auth.js
│   ├── models/
│   │   ├── User.js
│   │   ├── Song.js
│   │   ├── Playlist.js
│   │   └── PlayHistory.js
│   ├── routes/
│   │   ├── auth.js
│   │   ├── songs.js
│   │   ├── playlists.js
│   │   └── player.js
│   ├── services/
│   │   └── googleDrive.js
│   ├── .env.example
│   ├── .gitignore
│   ├── package.json
│   └── server.js
│
└── frontend/
    ├── public/
    ├── src/
    │   ├── components/
    │   │   ├── Layout.jsx
    │   │   ├── MusicPlayer.jsx
    │   │   └── PrivateRoute.jsx
    │   ├── pages/
    │   │   ├── Login.jsx
    │   │   ├── Register.jsx
    │   │   ├── Dashboard.jsx
    │   │   ├── Songs.jsx
    │   │   ├── UploadSong.jsx
    │   │   ├── Playlists.jsx
    │   │   └── PlaylistDetail.jsx
    │   ├── services/
    │   │   └── api.js
    │   ├── store/
    │   │   ├── authStore.js
    │   │   └── playerStore.js
    │   ├── App.jsx
    │   ├── main.jsx
    │   └── index.css
    ├── .env.example
    ├── .gitignore
    ├── index.html
    ├── package.json
    ├── postcss.config.cjs
    ├── tailwind.config.js
    └── vite.config.js
```

## 🔒 Security Considerations

- All passwords are hashed using bcrypt
- JWT tokens expire after 7 days
- API routes are protected with authentication middleware
- CORS is configured to accept requests only from frontend URL
- Environment variables are used for sensitive data
- Input validation on both client and server

## 🐛 Troubleshooting

### Backend won't start
- Check if MongoDB is running
- Verify all environment variables are set
- Ensure port 5000 is not in use

### Can't upload songs
- Verify Google Drive API credentials
- Check if file has public access
- Ensure file ID is correct

### Songs won't play
- Check browser console for errors
- Verify streaming URL is valid
- Try a different audio format

### Playback position not saving
- Check if user is authenticated
- Verify backend API is accessible
- Check browser network tab for failed requests

## 🤝 Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

## 📄 License

This project is licensed under the MIT License.

## 🙏 Acknowledgments

- Google Drive API for streaming capabilities
- TailwindCSS for beautiful styling
- The MERN stack community

## 📞 Support

For issues and questions:
- Open an issue on GitHub
- Check existing issues for solutions

---

**Built with ❤️ using the MERN Stack**
#   n o t S p o t i f y  
 