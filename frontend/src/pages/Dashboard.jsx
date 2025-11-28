import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Music, Clock, ListMusic, Play } from 'lucide-react';
import { playerAPI, songsAPI, playlistsAPI } from '../services/api';
import usePlayerStore from '../store/playerStore';
import useAuthStore from '../store/authStore';

const Dashboard = () => {
  const { user } = useAuthStore();
  const { playSong, setQueue } = usePlayerStore();
  const [recentlyPlayed, setRecentlyPlayed] = useState([]);
  const [playlists, setPlaylists] = useState([]);
  const [stats, setStats] = useState({ songs: 0, playlists: 0 });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadDashboardData();
  }, []);

  const loadDashboardData = async () => {
    try {
      setLoading(true);
      
      // Fetch recently played songs
      const recentResponse = await playerAPI.getRecentlyPlayed(10);
      setRecentlyPlayed(recentResponse.data.songs || []);

      // Fetch user's playlists
      const playlistsResponse = await playlistsAPI.getAllPlaylists();
      setPlaylists(playlistsResponse.data.playlists || []);

      // Fetch total songs count
      const songsResponse = await songsAPI.getAllSongs({ limit: 1 });
      setStats({
        songs: songsResponse.data.pagination?.total || 0,
        playlists: playlistsResponse.data.playlists?.length || 0
      });

    } catch (error) {
      console.error('Error loading dashboard:', error);
    } finally {
      setLoading(false);
    }
  };

  const handlePlaySong = (song) => {
    playSong(song);
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <div className="animate-spin text-4xl mb-4">⏳</div>
          <p className="text-dark-400">Loading dashboard...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen pb-32">
      {/* Welcome Section */}
      <div className="bg-gradient-to-b from-primary-900/20 to-transparent p-8">
        <h1 className="text-4xl font-bold mb-2">
          Welcome back, {user?.username}! 👋
        </h1>
        <p className="text-dark-400">Ready to enjoy some music?</p>
      </div>

      <div className="max-w-7xl mx-auto px-4 py-8">
        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
          <div className="card flex items-center gap-4">
            <div className="w-12 h-12 bg-primary-500/20 rounded-lg flex items-center justify-center">
              <Music className="text-primary-500" size={24} />
            </div>
            <div>
              <p className="text-dark-400 text-sm">Total Songs</p>
              <p className="text-2xl font-bold">{stats.songs}</p>
            </div>
          </div>

          <div className="card flex items-center gap-4">
            <div className="w-12 h-12 bg-primary-500/20 rounded-lg flex items-center justify-center">
              <ListMusic className="text-primary-500" size={24} />
            </div>
            <div>
              <p className="text-dark-400 text-sm">Playlists</p>
              <p className="text-2xl font-bold">{stats.playlists}</p>
            </div>
          </div>

          <div className="card flex items-center gap-4">
            <div className="w-12 h-12 bg-primary-500/20 rounded-lg flex items-center justify-center">
              <Clock className="text-primary-500" size={24} />
            </div>
            <div>
              <p className="text-dark-400 text-sm">Recently Played</p>
              <p className="text-2xl font-bold">{recentlyPlayed.length}</p>
            </div>
          </div>
        </div>

        {/* Quick Actions */}
        <div className="mb-8">
          <h2 className="text-2xl font-bold mb-4">Quick Actions</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <Link to="/songs" className="card hover:bg-dark-700 transition-colors">
              <Music className="mb-2 text-primary-500" size={32} />
              <h3 className="font-semibold text-lg">Browse Songs</h3>
              <p className="text-sm text-dark-400">Explore your music library</p>
            </Link>

            <Link to="/upload" className="card hover:bg-dark-700 transition-colors">
              <div className="text-3xl mb-2">⬆️</div>
              <h3 className="font-semibold text-lg">Upload Song</h3>
              <p className="text-sm text-dark-400">Add new music from Drive</p>
            </Link>

            <Link to="/playlists" className="card hover:bg-dark-700 transition-colors">
              <ListMusic className="mb-2 text-primary-500" size={32} />
              <h3 className="font-semibold text-lg">Playlists</h3>
              <p className="text-sm text-dark-400">Manage your collections</p>
            </Link>
          </div>
        </div>

        {/* Recently Played */}
        {recentlyPlayed.length > 0 && (
          <div className="mb-8">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-2xl font-bold">Recently Played</h2>
              <Link to="/songs" className="text-primary-500 hover:text-primary-400 text-sm">
                View All
              </Link>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {recentlyPlayed.slice(0, 6).map((song) => (
                <div
                  key={song._id}
                  className="card hover:bg-dark-700 transition-colors group cursor-pointer"
                  onClick={() => handlePlaySong(song)}
                >
                  <div className="flex items-center gap-4">
                    <div className="w-12 h-12 bg-dark-700 rounded flex items-center justify-center flex-shrink-0">
                      <Music size={24} className="text-dark-400" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <h3 className="font-semibold truncate">{song.title}</h3>
                      <p className="text-sm text-dark-400 truncate">{song.artist}</p>
                    </div>
                    <button className="opacity-0 group-hover:opacity-100 transition-opacity bg-primary-500 rounded-full p-2 hover:scale-105">
                      <Play size={20} fill="currentColor" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Your Playlists */}
        {playlists.length > 0 && (
          <div>
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-2xl font-bold">Your Playlists</h2>
              <Link to="/playlists" className="text-primary-500 hover:text-primary-400 text-sm">
                View All
              </Link>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
              {playlists.slice(0, 4).map((playlist) => (
                <Link
                  key={playlist._id}
                  to={`/playlists/${playlist._id}`}
                  className="card hover:bg-dark-700 transition-colors"
                >
                  <div className="w-full aspect-square bg-dark-700 rounded mb-3 flex items-center justify-center">
                    <ListMusic size={48} className="text-dark-500" />
                  </div>
                  <h3 className="font-semibold truncate">{playlist.name}</h3>
                  <p className="text-sm text-dark-400">
                    {playlist.songs?.length || 0} songs
                  </p>
                </Link>
              ))}
            </div>
          </div>
        )}

        {/* Empty State */}
        {recentlyPlayed.length === 0 && playlists.length === 0 && (
          <div className="text-center py-16">
            <div className="text-6xl mb-4">🎵</div>
            <h3 className="text-xl font-semibold mb-2">Start Building Your Library</h3>
            <p className="text-dark-400 mb-6">Upload your first song or create a playlist to get started</p>
            <Link to="/upload" className="btn-primary inline-block">
              Upload Your First Song
            </Link>
          </div>
        )}
      </div>
    </div>
  );
};

export default Dashboard;
