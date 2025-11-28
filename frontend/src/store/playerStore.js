import { create } from 'zustand';
import { playerAPI, songsAPI } from '../services/api';

const usePlayerStore = create((set, get) => ({
  // State
  currentSong: null,
  queue: [],
  queueIndex: 0,
  isPlaying: false,
  currentTime: 0,
  duration: 0,
  volume: 1,
  isMuted: false,
  loopMode: 'none', // 'none', 'one', 'all'
  shuffleMode: false,
  streamUrl: null,
  loading: false,
  
  // Audio element reference (set from component)
  audioRef: null,

  // Set audio ref
  setAudioRef: (ref) => set({ audioRef: ref }),

  // Play song
  playSong: async (song, addToQueue = false) => {
    const state = get();
    
    if (addToQueue) {
      set({ queue: [...state.queue, song] });
      return;
    }

    set({ loading: true });

    try {
      // Get stream URL
      const response = await songsAPI.getStreamUrl(song._id);
      const { streamUrl } = response.data;

      // Add to play history
      playerAPI.addToHistory(song._id).catch(console.error);

      set({
        currentSong: song,
        streamUrl,
        isPlaying: true,
        loading: false,
        currentTime: 0
      });

      // Play audio
      if (state.audioRef) {
        state.audioRef.src = streamUrl;
        state.audioRef.play();
      }
    } catch (error) {
      console.error('Error playing song:', error);
      set({ loading: false });
    }
  },

  // Play/Pause toggle
  togglePlay: () => {
    const state = get();
    
    if (state.audioRef) {
      if (state.isPlaying) {
        state.audioRef.pause();
      } else {
        state.audioRef.play();
      }
    }
    
    set({ isPlaying: !state.isPlaying });
  },

  // Play next song
  playNext: () => {
    const state = get();
    
    if (state.queue.length === 0) return;

    let nextIndex = state.queueIndex + 1;
    
    if (nextIndex >= state.queue.length) {
      if (state.loopMode === 'all') {
        nextIndex = 0;
      } else {
        return;
      }
    }

    set({ queueIndex: nextIndex });
    get().playSong(state.queue[nextIndex]);
  },

  // Play previous song
  playPrevious: () => {
    const state = get();
    
    if (state.currentTime > 3) {
      // If more than 3 seconds in, restart current song
      get().seek(0);
      return;
    }

    if (state.queue.length === 0) return;

    let prevIndex = state.queueIndex - 1;
    
    if (prevIndex < 0) {
      if (state.loopMode === 'all') {
        prevIndex = state.queue.length - 1;
      } else {
        return;
      }
    }

    set({ queueIndex: prevIndex });
    get().playSong(state.queue[prevIndex]);
  },

  // Set queue
  setQueue: (songs, startIndex = 0) => {
    set({ queue: songs, queueIndex: startIndex });
    if (songs.length > 0) {
      get().playSong(songs[startIndex]);
    }
  },

  // Add to queue
  addToQueue: (song) => {
    const state = get();
    set({ queue: [...state.queue, song] });
  },

  // Remove from queue
  removeFromQueue: (index) => {
    const state = get();
    const newQueue = state.queue.filter((_, i) => i !== index);
    set({ queue: newQueue });
  },

  // Clear queue
  clearQueue: () => set({ queue: [], queueIndex: 0 }),

  // Seek to position
  seek: (time) => {
    const state = get();
    if (state.audioRef) {
      state.audioRef.currentTime = time;
    }
    set({ currentTime: time });
  },

  // Set volume
  setVolume: (volume) => {
    const state = get();
    if (state.audioRef) {
      state.audioRef.volume = volume;
    }
    set({ volume, isMuted: false });
  },

  // Toggle mute
  toggleMute: () => {
    const state = get();
    if (state.audioRef) {
      state.audioRef.muted = !state.isMuted;
    }
    set({ isMuted: !state.isMuted });
  },

  // Set loop mode
  setLoopMode: (mode) => set({ loopMode: mode }),

  // Toggle shuffle
  toggleShuffle: () => {
    const state = get();
    set({ shuffleMode: !state.shuffleMode });
    
    if (!state.shuffleMode && state.queue.length > 0) {
      // Shuffle queue
      const currentSong = state.queue[state.queueIndex];
      const otherSongs = state.queue.filter((_, i) => i !== state.queueIndex);
      const shuffled = otherSongs.sort(() => Math.random() - 0.5);
      set({ queue: [currentSong, ...shuffled], queueIndex: 0 });
    }
  },

  // Update time
  updateTime: (time) => set({ currentTime: time }),

  // Set duration
  setDuration: (duration) => set({ duration }),

  // Save progress to server
  saveProgress: async () => {
    const state = get();
    if (state.currentSong && state.currentTime > 0) {
      try {
        await playerAPI.updateProgress(state.currentSong._id, state.currentTime);
      } catch (error) {
        console.error('Error saving progress:', error);
      }
    }
  },

  // Load last session
  loadLastSession: async () => {
    try {
      const response = await playerAPI.getLastSession();
      const { lastPlayedSong, lastPlayedPosition } = response.data;
      
      if (lastPlayedSong) {
        set({
          currentSong: lastPlayedSong,
          currentTime: lastPlayedPosition || 0
        });
        return { song: lastPlayedSong, position: lastPlayedPosition };
      }
    } catch (error) {
      console.error('Error loading last session:', error);
    }
    return null;
  },

  // Reset player
  reset: () => set({
    currentSong: null,
    queue: [],
    queueIndex: 0,
    isPlaying: false,
    currentTime: 0,
    duration: 0,
    streamUrl: null
  })
}));

export default usePlayerStore;
