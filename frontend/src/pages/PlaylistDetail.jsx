import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Music, Play, Trash2, Plus, ArrowLeft } from 'lucide-react';
import { playlistsAPI, songsAPI } from '../services/api';
import usePlayerStore from '../store/playerStore';

const PlaylistDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { playSong, setQueue } = usePlayerStore();
  
  const [playlist, setPlaylist] = useState(null);
  const [loading, setLoading] = useState(true);
  const [showAddSongModal, setShowAddSongModal] = useState(false);
  const [allSongs, setAllSongs] = useState([]);
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    loadPlaylist();
  }, [id]);

  const loadPlaylist = async () => {
    try {
      setLoading(true);
      const response = await playlistsAPI.getPlaylist(id);
      setPlaylist(response.data.playlist);
    } catch (error) {
      console.error('Error loading playlist:', error);
    } finally {
      setLoading(false);
    }
  };

  const loadAllSongs = async () => {
    try {
      const response = await songsAPI.getAllSongs({ limit: 100 });
      setAllSongs(response.data.songs || []);
    } catch (error) {
      console.error('Error loading songs:', error);
    }
  };

  const handlePlayPlaylist = () => {
    if (playlist?.songs?.length > 0) {
      setQueue(playlist.songs, 0);
    }
  };

  const handleRemoveSong = async (songId) => {
    try {
      await playlistsAPI.removeSongFromPlaylist(id, songId);
      loadPlaylist();
    } catch (error) {
      console.error('Error removing song:', error);
    }
  };

  const handleAddSong = async (songId) => {
    try {
      await playlistsAPI.addSongToPlaylist(id, songId);
      loadPlaylist();
      setShowAddSongModal(false);
      setSearchQuery('');
    } catch (error) {
      console.error('Error adding song:', error);
    }
  };

  const handleDeletePlaylist = async () => {
    if (!window.confirm('Are you sure you want to delete this playlist?')) return;
    
    try {
      await playlistsAPI.deletePlaylist(id);
      navigate('/playlists');
    } catch (error) {
      console.error('Error deleting playlist:', error);
    }
  };

  const openAddSongModal = () => {
    loadAllSongs();
    setShowAddSongModal(true);
  };

  const filteredSongs = allSongs.filter(song => {
    const alreadyInPlaylist = playlist?.songs?.some(s => s._id === song._id);
    const matchesSearch = searchQuery === '' || 
      song.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      song.artist.toLowerCase().includes(searchQuery.toLowerCase());
    return !alreadyInPlaylist && matchesSearch;
  });

  const formatDuration = (seconds) => {
    if (!seconds) return '--:--';
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <div className="animate-spin text-4xl mb-4">⏳</div>
          <p className="text-dark-400">Loading playlist...</p>
        </div>
      </div>
    );
  }

  if (!playlist) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <h2 className="text-2xl font-bold mb-2">Playlist not found</h2>
          <button onClick={() => navigate('/playlists')} className="btn-primary mt-4">
            Back to Playlists
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen pb-32">
      {/* Header */}
      <div className="bg-gradient-to-b from-primary-900/20 to-transparent p-8">
        <button
          onClick={() => navigate('/playlists')}
          className="flex items-center gap-2 text-dark-400 hover:text-white mb-4 transition-colors"
        >
          <ArrowLeft size={20} />
          Back to Playlists
        </button>
        
        <div className="flex items-end gap-6">
          <div className="w-48 h-48 bg-gradient-to-br from-primary-900/40 to-dark-700 rounded-lg flex items-center justify-center flex-shrink-0">
            <Music size={80} className="text-dark-500" />
          </div>
          <div className="flex-1">
            <p className="text-sm uppercase text-dark-400 mb-2">Playlist</p>
            <h1 className="text-5xl font-bold mb-4">{playlist.name}</h1>
            <p className="text-dark-300 mb-2">{playlist.description}</p>
            <p className="text-dark-400">{playlist.songs?.length || 0} songs</p>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 py-8">
        {/* Actions */}
        <div className="flex gap-4 mb-6">
          {playlist.songs?.length > 0 && (
            <button onClick={handlePlayPlaylist} className="btn-primary">
              <Play size={20} className="inline mr-2" fill="currentColor" />
              Play All
            </button>
          )}
          <button onClick={openAddSongModal} className="btn-secondary">
            <Plus size={20} className="inline mr-2" />
            Add Songs
          </button>
          <button
            onClick={handleDeletePlaylist}
            className="btn-secondary text-red-500 hover:bg-red-500/10 ml-auto"
          >
            <Trash2 size={20} className="inline mr-2" />
            Delete Playlist
          </button>
        </div>

        {/* Songs List */}
        {playlist.songs?.length === 0 ? (
          <div className="text-center py-16">
            <div className="text-6xl mb-4">🎵</div>
            <h3 className="text-xl font-semibold mb-2">No songs in this playlist</h3>
            <p className="text-dark-400 mb-6">Add some songs to get started</p>
            <button onClick={openAddSongModal} className="btn-primary">
              Add Songs
            </button>
          </div>
        ) : (
          <div className="card overflow-hidden">
            <div className="divide-y divide-dark-700">
              {playlist.songs.map((song, index) => (
                <div
                  key={song._id}
                  className="song-row grid grid-cols-12 gap-4 px-4 py-3 items-center group"
                >
                  <div className="col-span-1 text-dark-400">
                    <span className="group-hover:hidden">{index + 1}</span>
                    <button
                      onClick={() => playSong(song)}
                      className="hidden group-hover:block text-primary-500 hover:text-primary-400"
                    >
                      <Play size={16} fill="currentColor" />
                    </button>
                  </div>

                  <div className="col-span-5 flex items-center gap-3">
                    <div className="w-10 h-10 bg-dark-700 rounded flex items-center justify-center flex-shrink-0">
                      <Music size={20} className="text-dark-400" />
                    </div>
                    <div className="min-w-0">
                      <p className="font-medium truncate">{song.title}</p>
                    </div>
                  </div>

                  <div className="col-span-3 text-dark-400 truncate">
                    {song.artist}
                  </div>

                  <div className="col-span-2 text-dark-400">
                    {formatDuration(song.duration)}
                  </div>

                  <div className="col-span-1">
                    <button
                      onClick={() => handleRemoveSong(song._id)}
                      className="opacity-0 group-hover:opacity-100 p-2 hover:text-red-500 transition-opacity"
                      title="Remove from playlist"
                    >
                      <Trash2 size={18} />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Add Song Modal */}
      {showAddSongModal && (
        <div className="fixed inset-0 bg-black/70 flex items-center justify-center z-50 p-4">
          <div className="card max-w-2xl w-full max-h-[80vh] flex flex-col">
            <h2 className="text-2xl font-bold mb-4">Add Songs to Playlist</h2>
            
            <input
              type="text"
              placeholder="Search songs..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="input-field mb-4"
            />

            <div className="flex-1 overflow-y-auto mb-4">
              {filteredSongs.length === 0 ? (
                <p className="text-center text-dark-400 py-8">
                  {allSongs.length === 0 ? 'No songs available' : 'All songs already in playlist'}
                </p>
              ) : (
                <div className="space-y-2">
                  {filteredSongs.map((song) => (
                    <div
                      key={song._id}
                      className="flex items-center gap-3 p-3 hover:bg-dark-700 rounded-lg cursor-pointer"
                      onClick={() => handleAddSong(song._id)}
                    >
                      <div className="w-10 h-10 bg-dark-700 rounded flex items-center justify-center flex-shrink-0">
                        <Music size={20} className="text-dark-400" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="font-medium truncate">{song.title}</p>
                        <p className="text-sm text-dark-400 truncate">{song.artist}</p>
                      </div>
                      <button className="btn-secondary">Add</button>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <button
              onClick={() => {
                setShowAddSongModal(false);
                setSearchQuery('');
              }}
              className="btn-secondary w-full"
            >
              Close
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default PlaylistDetail;
