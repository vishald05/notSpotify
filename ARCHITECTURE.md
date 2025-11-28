# 🏗️ notSpotify Architecture

## System Overview

```
┌─────────────────────────────────────────────────────────────────┐
│                         USER DEVICES                             │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐          │
│  │   Desktop    │  │    Mobile    │  │    Tablet    │          │
│  │   Browser    │  │   Browser    │  │   Browser    │          │
│  └──────┬───────┘  └──────┬───────┘  └──────┬───────┘          │
└─────────┼──────────────────┼──────────────────┼─────────────────┘
          │                  │                  │
          └──────────────────┼──────────────────┘
                             │
                    ┌────────▼────────┐
                    │  REACT FRONTEND │
                    │   (Port 3000)   │
                    │                 │
                    │  • Vite         │
                    │  • React Router │
                    │  • Zustand      │
                    │  • TailwindCSS  │
                    │  • Axios        │
                    └────────┬────────┘
                             │
                    ┌────────▼────────┐
                    │   REST API      │
                    └────────┬────────┘
                             │
                    ┌────────▼────────┐
                    │  NODE.JS/EXPRESS│
                    │   (Port 5000)   │
                    │                 │
                    │  • JWT Auth     │
                    │  • CORS         │
                    │  • Validation   │
                    └─────┬─────┬─────┘
                          │     │
              ┌───────────┘     └───────────┐
              │                             │
     ┌────────▼────────┐          ┌────────▼────────┐
     │    MONGODB      │          │  GOOGLE DRIVE   │
     │                 │          │      API        │
     │  • Users        │          │                 │
     │  • Songs        │          │  • Stream URLs  │
     │  • Playlists    │          │  • File Access  │
     │  • History      │          │  • Validation   │
     └─────────────────┘          └─────────────────┘
```

## Data Flow

### 1. User Authentication Flow
```
User (Login)
    │
    ├──> Frontend (React)
    │       │
    │       ├──> POST /api/auth/login
    │       │
    │       ├──> Backend (Express)
    │       │       │
    │       │       ├──> Verify credentials (bcrypt)
    │       │       │
    │       │       ├──> MongoDB (User model)
    │       │       │
    │       │       ├──> Generate JWT token
    │       │       │
    │       │       └──> Return { user, token }
    │       │
    │       └──> Store token in localStorage
    │
    └──> Redirect to Dashboard
```

### 2. Song Upload Flow
```
User (Upload Song)
    │
    ├──> Upload audio to Google Drive
    │       │
    │       └──> Get shareable link
    │
    ├──> Frontend (Upload Form)
    │       │
    │       ├──> Extract file ID
    │       │
    │       ├──> POST /api/songs/upload-metadata
    │       │       {
    │       │         title, artist, driveFileId
    │       │       }
    │       │
    │       └──> Backend
    │               │
    │               ├──> Validate Drive file (Google API)
    │               │
    │               ├──> Generate stream URL
    │               │
    │               ├──> Save to MongoDB (Song model)
    │               │
    │               └──> Return song data
    │
    └──> Show success message
```

### 3. Music Playback Flow
```
User (Click Play)
    │
    ├──> Frontend (Player Component)
    │       │
    │       ├──> GET /api/songs/:id/stream-url
    │       │
    │       ├──> Backend
    │       │       │
    │       │       ├──> Check if cached URL is valid
    │       │       │
    │       │       ├──> If expired:
    │       │       │       │
    │       │       │       ├──> Google Drive API
    │       │       │       │       │
    │       │       │       │       └──> Generate new URL
    │       │       │       │
    │       │       │       └──> Update MongoDB
    │       │       │
    │       │       └──> Return stream URL
    │       │
    │       ├──> Load URL in <audio> element
    │       │
    │       ├──> Stream from Google Drive
    │       │
    │       └──> Play audio (no download!)
    │
    └──> Every 5 seconds:
            │
            └──> POST /api/player/update-progress
                    │
                    └──> Save position to MongoDB
```

### 4. Playlist Management Flow
```
User (Create Playlist)
    │
    ├──> POST /api/playlists
    │       {
    │         name: "My Playlist"
    │       }
    │
    ├──> Backend creates playlist
    │       │
    │       └──> MongoDB (Playlist model)
    │
    └──> User adds songs
            │
            ├──> PUT /api/playlists/:id
            │       {
            │         addSong: songId
            │       }
            │
            └──> Backend updates playlist
                    │
                    └──> MongoDB (push to songs array)
```

## Component Architecture

### Frontend Components
```
App.jsx
├── Router
│   ├── Public Routes
│   │   ├── Login.jsx
│   │   └── Register.jsx
│   │
│   └── Private Routes (with Layout)
│       ├── Layout.jsx
│       │   ├── Sidebar Navigation
│       │   ├── User Profile Section
│       │   └── MusicPlayer.jsx (sticky)
│       │
│       ├── Dashboard.jsx
│       │   ├── Stats Cards
│       │   ├── Quick Actions
│       │   ├── Recently Played
│       │   └── Playlists Preview
│       │
│       ├── Songs.jsx
│       │   ├── Search Bar
│       │   ├── Song List
│       │   └── Play Actions
│       │
│       ├── UploadSong.jsx
│       │   ├── Form Inputs
│       │   ├── Drive ID Parser
│       │   └── Validation
│       │
│       ├── Playlists.jsx
│       │   ├── Playlist Grid
│       │   └── Create Modal
│       │
│       └── PlaylistDetail.jsx
│           ├── Song List
│           ├── Add Songs Modal
│           └── Play All
```

### Backend Routes
```
server.js
├── Middleware
│   ├── CORS
│   ├── Helmet (security)
│   ├── Morgan (logging)
│   └── JSON parser
│
├── Routes
│   ├── /api/auth
│   │   ├── POST /register
│   │   ├── POST /login
│   │   └── GET /me
│   │
│   ├── /api/songs
│   │   ├── POST /upload-metadata
│   │   ├── GET /
│   │   ├── GET /:id
│   │   ├── GET /:id/stream-url
│   │   ├── PUT /:id
│   │   └── DELETE /:id
│   │
│   ├── /api/playlists
│   │   ├── POST /
│   │   ├── GET /
│   │   ├── GET /:id
│   │   ├── PUT /:id
│   │   └── DELETE /:id
│   │
│   └── /api/player
│       ├── POST /update-progress
│       ├── GET /last-session
│       ├── POST /history
│       ├── GET /history
│       └── GET /recently-played
│
└── Error Handlers
```

## State Management

### Auth Store (Zustand)
```javascript
{
  user: User | null,
  token: string | null,
  isAuthenticated: boolean,
  loading: boolean,
  error: string | null,
  
  // Actions
  register(userData),
  login(credentials),
  logout(),
  updateUser(userData)
}
```

### Player Store (Zustand)
```javascript
{
  currentSong: Song | null,
  queue: Song[],
  queueIndex: number,
  isPlaying: boolean,
  currentTime: number,
  duration: number,
  volume: number,
  isMuted: boolean,
  loopMode: 'none' | 'one' | 'all',
  shuffleMode: boolean,
  streamUrl: string | null,
  
  // Actions
  playSong(song),
  togglePlay(),
  playNext(),
  playPrevious(),
  setQueue(songs),
  seek(time),
  setVolume(volume),
  saveProgress(),
  loadLastSession()
}
```

## Database Schema

### User Collection
```javascript
{
  _id: ObjectId,
  username: String,
  email: String,
  password: String (hashed),
  playlists: [ObjectId],
  lastPlayedSong: ObjectId,
  lastPlayedPosition: Number,
  createdAt: Date
}
```

### Song Collection
```javascript
{
  _id: ObjectId,
  title: String,
  artist: String,
  duration: Number,
  driveFileId: String,
  streamUrl: String,
  streamUrlExpiry: Date,
  uploadedBy: ObjectId,
  playCount: Number,
  createdAt: Date
}
```

### Playlist Collection
```javascript
{
  _id: ObjectId,
  name: String,
  userId: ObjectId,
  songs: [ObjectId],
  description: String,
  isPublic: Boolean,
  createdAt: Date,
  updatedAt: Date
}
```

### PlayHistory Collection
```javascript
{
  _id: ObjectId,
  userId: ObjectId,
  songId: ObjectId,
  playedAt: Date
}
```

## Security Features

```
┌─────────────────────────────────────┐
│         Security Layer              │
├─────────────────────────────────────┤
│  • JWT Token Authentication         │
│  • bcrypt Password Hashing          │
│  • CORS Protection                  │
│  • Helmet Security Headers          │
│  • Input Validation                 │
│  • Protected Routes                 │
│  • Environment Variables            │
│  • HTTPS (production)               │
└─────────────────────────────────────┘
```

## Deployment Architecture

```
┌──────────────────────┐
│   Users (Global)     │
└──────────┬───────────┘
           │
┌──────────▼───────────┐
│  Vercel/Netlify      │
│  (Frontend CDN)      │
│  • React Build       │
│  • Global Edge       │
└──────────┬───────────┘
           │
┌──────────▼───────────┐
│  Render/Railway      │
│  (Backend API)       │
│  • Node.js Server    │
│  • Auto-scaling      │
└─────┬──────────┬─────┘
      │          │
┌─────▼──────┐ ┌─▼────────────┐
│  MongoDB   │ │ Google Drive │
│   Atlas    │ │     API      │
│  (Cloud)   │ │   (Cloud)    │
└────────────┘ └──────────────┘
```

---

This architecture ensures:
- ✅ Scalability
- ✅ Security
- ✅ Performance
- ✅ Cross-device sync
- ✅ Real-time streaming
