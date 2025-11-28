import React, { useEffect, useRef, useState } from 'react';
import { Play, Pause, SkipForward, SkipBack, Volume2, VolumeX, Repeat, Shuffle, List } from 'lucide-react';
import usePlayerStore from '../store/playerStore';

const MusicPlayer = () => {
  const audioRef = useRef(null);
  const progressInterval = useRef(null);
  const [showQueue, setShowQueue] = useState(false);

  const {
    currentSong,
    queue,
    queueIndex,
    isPlaying,
    currentTime,
    duration,
    volume,
    isMuted,
    loopMode,
    shuffleMode,
    streamUrl,
    loading,
    setAudioRef,
    togglePlay,
    playNext,
    playPrevious,
    seek,
    setVolume,
    toggleMute,
    setLoopMode,
    toggleShuffle,
    updateTime,
    setDuration,
    saveProgress,
    playSong,
    removeFromQueue
  } = usePlayerStore();

  // Initialize audio ref
  useEffect(() => {
    if (audioRef.current) {
      setAudioRef(audioRef.current);
    }
  }, [setAudioRef]);

  // Set up audio event listeners
  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;

    const handleTimeUpdate = () => {
      updateTime(audio.currentTime);
    };

    const handleLoadedMetadata = () => {
      setDuration(audio.duration);
    };

    const handleEnded = () => {
      if (loopMode === 'one') {
        audio.currentTime = 0;
        audio.play();
      } else {
        playNext();
      }
    };

    const handleError = (e) => {
      console.error('Audio error:', e);
    };

    audio.addEventListener('timeupdate', handleTimeUpdate);
    audio.addEventListener('loadedmetadata', handleLoadedMetadata);
    audio.addEventListener('ended', handleEnded);
    audio.addEventListener('error', handleError);

    return () => {
      audio.removeEventListener('timeupdate', handleTimeUpdate);
      audio.removeEventListener('loadedmetadata', handleLoadedMetadata);
      audio.removeEventListener('ended', handleEnded);
      audio.removeEventListener('error', handleError);
    };
  }, [loopMode, playNext, updateTime, setDuration]);

  // Save progress periodically
  useEffect(() => {
    if (isPlaying) {
      progressInterval.current = setInterval(() => {
        saveProgress();
      }, 5000); // Save every 5 seconds
    }

    return () => {
      if (progressInterval.current) {
        clearInterval(progressInterval.current);
      }
    };
  }, [isPlaying, saveProgress]);

  // Format time
  const formatTime = (seconds) => {
    if (!seconds || isNaN(seconds)) return '0:00';
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  // Handle seek
  const handleSeek = (e) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const percentage = x / rect.width;
    const newTime = percentage * duration;
    seek(newTime);
  };

  if (!currentSong) {
    return null;
  }

  return (
    <>
      <audio ref={audioRef} />
      
      {/* Main Player Bar */}
      <div className="fixed bottom-0 left-0 right-0 bg-dark-800 border-t border-dark-700 z-50">
        {/* Progress Bar */}
        <div 
          className="h-1 bg-dark-700 cursor-pointer group"
          onClick={handleSeek}
        >
          <div 
            className="h-full bg-primary-500 relative group-hover:bg-primary-400 transition-colors"
            style={{ width: `${duration ? (currentTime / duration) * 100 : 0}%` }}
          >
            <div className="absolute right-0 top-1/2 -translate-y-1/2 w-3 h-3 bg-white rounded-full opacity-0 group-hover:opacity-100 transition-opacity" />
          </div>
        </div>

        {/* Player Controls */}
        <div className="px-4 py-3">
          <div className="flex items-center justify-between max-w-screen-2xl mx-auto">
            {/* Song Info */}
            <div className="flex items-center gap-4 flex-1 min-w-0">
              <div className="w-14 h-14 bg-dark-700 rounded flex items-center justify-center flex-shrink-0">
                <div className="text-2xl">🎵</div>
              </div>
              <div className="min-w-0 flex-1">
                <h3 className="font-semibold text-white truncate">{currentSong.title}</h3>
                <p className="text-sm text-dark-400 truncate">{currentSong.artist}</p>
              </div>
            </div>

            {/* Center Controls */}
            <div className="flex flex-col items-center gap-2 flex-1">
              <div className="flex items-center gap-4">
                {/* Shuffle */}
                <button
                  onClick={toggleShuffle}
                  className={`p-2 hover:text-primary-500 transition-colors ${
                    shuffleMode ? 'text-primary-500' : 'text-dark-400'
                  }`}
                  title="Shuffle"
                >
                  <Shuffle size={18} />
                </button>

                {/* Previous */}
                <button
                  onClick={playPrevious}
                  className="p-2 hover:text-white text-dark-300 transition-colors"
                  title="Previous"
                >
                  <SkipBack size={20} fill="currentColor" />
                </button>

                {/* Play/Pause */}
                <button
                  onClick={togglePlay}
                  className="w-10 h-10 rounded-full bg-white text-dark-900 flex items-center justify-center hover:scale-105 transition-transform disabled:opacity-50"
                  disabled={loading}
                  title={isPlaying ? 'Pause' : 'Play'}
                >
                  {loading ? (
                    <div className="animate-spin">⏳</div>
                  ) : isPlaying ? (
                    <Pause size={20} fill="currentColor" />
                  ) : (
                    <Play size={20} fill="currentColor" className="ml-1" />
                  )}
                </button>

                {/* Next */}
                <button
                  onClick={playNext}
                  className="p-2 hover:text-white text-dark-300 transition-colors"
                  title="Next"
                >
                  <SkipForward size={20} fill="currentColor" />
                </button>

                {/* Loop */}
                <button
                  onClick={() => setLoopMode(
                    loopMode === 'none' ? 'all' : loopMode === 'all' ? 'one' : 'none'
                  )}
                  className={`p-2 hover:text-primary-500 transition-colors relative ${
                    loopMode !== 'none' ? 'text-primary-500' : 'text-dark-400'
                  }`}
                  title={`Loop: ${loopMode}`}
                >
                  <Repeat size={18} />
                  {loopMode === 'one' && (
                    <span className="absolute top-1 right-1 text-xs font-bold">1</span>
                  )}
                </button>
              </div>

              {/* Time Display */}
              <div className="flex items-center gap-2 text-xs text-dark-400">
                <span>{formatTime(currentTime)}</span>
                <span>/</span>
                <span>{formatTime(duration)}</span>
              </div>
            </div>

            {/* Right Controls */}
            <div className="flex items-center gap-4 flex-1 justify-end">
              {/* Queue */}
              <button
                onClick={() => setShowQueue(!showQueue)}
                className={`p-2 hover:text-primary-500 transition-colors ${
                  showQueue ? 'text-primary-500' : 'text-dark-400'
                }`}
                title="Queue"
              >
                <List size={20} />
                {queue.length > 0 && (
                  <span className="ml-1 text-xs">({queue.length})</span>
                )}
              </button>

              {/* Volume */}
              <div className="flex items-center gap-2">
                <button
                  onClick={toggleMute}
                  className="p-2 hover:text-white text-dark-400 transition-colors"
                  title={isMuted ? 'Unmute' : 'Mute'}
                >
                  {isMuted || volume === 0 ? (
                    <VolumeX size={20} />
                  ) : (
                    <Volume2 size={20} />
                  )}
                </button>
                <input
                  type="range"
                  min="0"
                  max="1"
                  step="0.01"
                  value={isMuted ? 0 : volume}
                  onChange={(e) => setVolume(parseFloat(e.target.value))}
                  className="w-24 accent-primary-500"
                />
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Queue Panel */}
      {showQueue && (
        <div className="fixed bottom-24 right-4 w-96 max-h-96 bg-dark-800 border border-dark-700 rounded-lg shadow-2xl overflow-hidden z-40">
          <div className="p-4 border-b border-dark-700">
            <h3 className="font-semibold">Queue ({queue.length})</h3>
          </div>
          <div className="overflow-y-auto max-h-80">
            {queue.length === 0 ? (
              <div className="p-8 text-center text-dark-400">
                Queue is empty
              </div>
            ) : (
              queue.map((song, index) => (
                <div
                  key={`${song._id}-${index}`}
                  className={`p-3 hover:bg-dark-700 cursor-pointer flex items-center gap-3 ${
                    index === queueIndex ? 'bg-dark-700 border-l-4 border-primary-500' : ''
                  }`}
                  onClick={() => playSong(queue[index])}
                >
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium truncate">{song.title}</p>
                    <p className="text-xs text-dark-400 truncate">{song.artist}</p>
                  </div>
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      removeFromQueue(index);
                    }}
                    className="text-dark-400 hover:text-red-500 transition-colors"
                  >
                    ×
                  </button>
                </div>
              ))
            )}
          </div>
        </div>
      )}
    </>
  );
};

export default MusicPlayer;
