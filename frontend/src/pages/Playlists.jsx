import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ListMusic, Plus, Music } from 'lucide-react';
import { playlistsAPI } from '../services/api';

const Playlists = () => {
  const [playlists, setPlaylists] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [newPlaylistName, setNewPlaylistName] = useState('');
  const [creating, setCreating] = useState(false);

  useEffect(() => {
    loadPlaylists();
  }, []);

  const loadPlaylists = async () => {
    try {
      setLoading(true);
      const response = await playlistsAPI.getAllPlaylists();
      setPlaylists(response.data.playlists || []);
    } catch (error) {
      console.error('Error loading playlists:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleCreatePlaylist = async (e) => {
    e.preventDefault();
    if (!newPlaylistName.trim()) return;

    setCreating(true);
    try {
      await playlistsAPI.createPlaylist({ name: newPlaylistName });
      setNewPlaylistName('');
      setShowCreateModal(false);
      loadPlaylists();
    } catch (error) {
      console.error('Error creating playlist:', error);
    } finally {
      setCreating(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <div className="animate-spin text-4xl mb-4">⏳</div>
          <p className="text-dark-400">Loading playlists...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen pb-32">
      {/* Header */}
      <div className="bg-gradient-to-b from-primary-900/20 to-transparent p-8">
        <h1 className="text-4xl font-bold mb-2">Your Playlists</h1>
        <p className="text-dark-400">{playlists.length} playlists</p>
      </div>

      <div className="max-w-7xl mx-auto px-4 py-8">
        {/* Create Button */}
        <div className="mb-6">
          <button
            onClick={() => setShowCreateModal(true)}
            className="btn-primary"
          >
            <Plus size={20} className="inline mr-2" />
            Create Playlist
          </button>
        </div>

        {/* Playlists Grid */}
        {playlists.length === 0 ? (
          <div className="text-center py-16">
            <div className="text-6xl mb-4">📝</div>
            <h3 className="text-xl font-semibold mb-2">No playlists yet</h3>
            <p className="text-dark-400 mb-6">Create your first playlist to organize your music</p>
            <button onClick={() => setShowCreateModal(true)} className="btn-primary">
              Create Your First Playlist
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            {playlists.map((playlist) => (
              <Link
                key={playlist._id}
                to={`/playlists/${playlist._id}`}
                className="card hover:bg-dark-700 transition-colors group"
              >
                <div className="w-full aspect-square bg-gradient-to-br from-primary-900/20 to-dark-700 rounded mb-3 flex items-center justify-center relative overflow-hidden">
                  <ListMusic size={64} className="text-dark-500" />
                  {playlist.songs && playlist.songs.length > 0 && (
                    <div className="absolute bottom-0 left-0 right-0 bg-black/50 backdrop-blur-sm p-2">
                      <div className="flex -space-x-2">
                        {playlist.songs.slice(0, 4).map((song, idx) => (
                          <div
                            key={idx}
                            className="w-8 h-8 rounded bg-dark-600 border-2 border-dark-800 flex items-center justify-center"
                          >
                            <Music size={16} className="text-dark-400" />
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
                <h3 className="font-semibold truncate group-hover:text-primary-500 transition-colors">
                  {playlist.name}
                </h3>
                <p className="text-sm text-dark-400">
                  {playlist.songs?.length || 0} songs
                </p>
                {playlist.description && (
                  <p className="text-xs text-dark-500 mt-1 truncate">
                    {playlist.description}
                  </p>
                )}
              </Link>
            ))}
          </div>
        )}
      </div>

      {/* Create Playlist Modal */}
      {showCreateModal && (
        <div className="fixed inset-0 bg-black/70 flex items-center justify-center z-50 p-4">
          <div className="card max-w-md w-full">
            <h2 className="text-2xl font-bold mb-4">Create Playlist</h2>
            <form onSubmit={handleCreatePlaylist}>
              <div className="mb-4">
                <label htmlFor="playlistName" className="block text-sm font-medium text-dark-300 mb-2">
                  Playlist Name
                </label>
                <input
                  type="text"
                  id="playlistName"
                  value={newPlaylistName}
                  onChange={(e) => setNewPlaylistName(e.target.value)}
                  className="input-field"
                  placeholder="My Awesome Playlist"
                  autoFocus
                  required
                />
              </div>
              <div className="flex gap-3">
                <button
                  type="submit"
                  disabled={creating || !newPlaylistName.trim()}
                  className="btn-primary flex-1 disabled:opacity-50"
                >
                  {creating ? 'Creating...' : 'Create'}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setShowCreateModal(false);
                    setNewPlaylistName('');
                  }}
                  className="btn-secondary"
                  disabled={creating}
                >
                  Cancel
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Playlists;
