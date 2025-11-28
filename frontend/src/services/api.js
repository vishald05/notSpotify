import axios from 'axios';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

// Create axios instance
const api = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json'
  }
});

// Request interceptor to add auth token
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Response interceptor to handle errors
api.interceptors.response.use(
  (response) => response.data,
  (error) => {
    if (error.response?.status === 401) {
      // Token expired or invalid
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      window.location.href = '/login';
    }
    return Promise.reject(error.response?.data || error.message);
  }
);

// Auth API
export const authAPI = {
  register: (userData) => api.post('/auth/register', userData),
  login: (credentials) => api.post('/auth/login', credentials),
  getCurrentUser: () => api.get('/auth/me')
};

// Songs API
export const songsAPI = {
  uploadMetadata: (songData) => api.post('/songs/upload-metadata', songData),
  getAllSongs: (params) => api.get('/songs', { params }),
  getSong: (id) => api.get(`/songs/${id}`),
  getStreamUrl: (id) => api.get(`/songs/${id}/stream-url`),
  updateSong: (id, data) => api.put(`/songs/${id}`, data),
  deleteSong: (id) => api.delete(`/songs/${id}`)
};

// Playlists API
export const playlistsAPI = {
  createPlaylist: (data) => api.post('/playlists', data),
  getAllPlaylists: () => api.get('/playlists'),
  getPlaylist: (id) => api.get(`/playlists/${id}`),
  updatePlaylist: (id, data) => api.put(`/playlists/${id}`, data),
  deletePlaylist: (id) => api.delete(`/playlists/${id}`),
  addSongToPlaylist: (id, songId) => api.put(`/playlists/${id}`, { addSong: songId }),
  removeSongFromPlaylist: (id, songId) => api.put(`/playlists/${id}`, { removeSong: songId })
};

// Player API
export const playerAPI = {
  updateProgress: (songId, position) => api.post('/player/update-progress', { songId, position }),
  getLastSession: () => api.get('/player/last-session'),
  addToHistory: (songId) => api.post('/player/history', { songId }),
  getHistory: (limit) => api.get('/player/history', { params: { limit } }),
  getRecentlyPlayed: (limit) => api.get('/player/recently-played', { params: { limit } })
};

export default api;
