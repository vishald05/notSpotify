import React, { useEffect, useState } from 'react';
import { Music, Play, Search, MoreVertical, Trash2, Edit } from 'lucide-react';
import { songsAPI } from '../services/api';
import usePlayerStore from '../store/playerStore';

const Songs = () => {
  const { playSong, setQueue } = usePlayerStore();
  const [songs, setSongs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [filteredSongs, setFilteredSongs] = useState([]);

  useEffect(() => {
    loadSongs();
  }, []);

  useEffect(() => {
    // Filter songs based on search query
    if (searchQuery.trim() === '') {
      setFilteredSongs(songs);
    } else {
      const filtered = songs.filter(song =>
        song.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        song.artist.toLowerCase().includes(searchQuery.toLowerCase())
      );
      setFilteredSongs(filtered);
    }
  }, [searchQuery, songs]);

  const loadSongs = async () => {
    try {
      setLoading(true);
      const response = await songsAPI.getAllSongs({ limit: 100 });
      setSongs(response.data.songs || []);
      setFilteredSongs(response.data.songs || []);
    } catch (error) {
      console.error('Error loading songs:', error);
    } finally {
      setLoading(false);
    }
  };

  const handlePlaySong = (song) => {
    playSong(song);
  };

  const handlePlayAll = () => {
    if (filteredSongs.length > 0) {
      setQueue(filteredSongs, 0);
    }
  };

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
          <p className="text-dark-400">Loading songs...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen pb-32">
      {/* Header */}
      <div className="bg-gradient-to-b from-primary-900/20 to-transparent p-8">
        <h1 className="text-4xl font-bold mb-2">Your Songs</h1>
        <p className="text-dark-400">{songs.length} tracks in your library</p>
      </div>

      <div className="max-w-7xl mx-auto px-4 py-8">
        {/* Search and Actions */}
        <div className="flex flex-col md:flex-row gap-4 mb-6">
          <div className="flex-1 relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-dark-400" size={20} />
            <input
              type="text"
              placeholder="Search songs or artists..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="input-field pl-10"
            />
          </div>
          {filteredSongs.length > 0 && (
            <button onClick={handlePlayAll} className="btn-primary">
              <Play size={20} className="inline mr-2" fill="currentColor" />
              Play All
            </button>
          )}
        </div>

        {/* Songs List */}
        {filteredSongs.length === 0 ? (
          <div className="text-center py-16">
            <div className="text-6xl mb-4">🎵</div>
            <h3 className="text-xl font-semibold mb-2">
              {searchQuery ? 'No songs found' : 'No songs yet'}
            </h3>
            <p className="text-dark-400 mb-6">
              {searchQuery 
                ? 'Try a different search term' 
                : 'Upload your first song to get started'}
            </p>
          </div>
        ) : (
          <div className="card overflow-hidden">
            {/* Table Header */}
            <div className="grid grid-cols-12 gap-4 px-4 py-3 border-b border-dark-700 text-sm text-dark-400 font-medium">
              <div className="col-span-1">#</div>
              <div className="col-span-5">Title</div>
              <div className="col-span-3">Artist</div>
              <div className="col-span-2">Duration</div>
              <div className="col-span-1"></div>
            </div>

            {/* Songs */}
            <div className="divide-y divide-dark-700">
              {filteredSongs.map((song, index) => (
                <div
                  key={song._id}
                  className="song-row grid grid-cols-12 gap-4 px-4 py-3 items-center group"
                >
                  <div className="col-span-1 text-dark-400">
                    <span className="group-hover:hidden">{index + 1}</span>
                    <button
                      onClick={() => handlePlaySong(song)}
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
                    <button className="opacity-0 group-hover:opacity-100 p-2 hover:text-primary-500 transition-opacity">
                      <MoreVertical size={20} />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default Songs;
