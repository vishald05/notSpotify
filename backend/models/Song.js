import mongoose from 'mongoose';

const songSchema = new mongoose.Schema({
  title: {
    type: String,
    required: [true, 'Song title is required'],
    trim: true
  },
  artist: {
    type: String,
    required: [true, 'Artist name is required'],
    trim: true
  },
  duration: {
    type: Number,
    default: 0
  },
  driveFileId: {
    type: String,
    required: [true, 'Google Drive file ID is required'],
    unique: true
  },
  streamUrl: {
    type: String,
    default: null
  },
  streamUrlExpiry: {
    type: Date,
    default: null
  },
  uploadedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  playCount: {
    type: Number,
    default: 0
  },
  createdAt: {
    type: Date,
    default: Date.now
  }
});

// Index for faster queries
songSchema.index({ title: 'text', artist: 'text' });
songSchema.index({ uploadedBy: 1, createdAt: -1 });

const Song = mongoose.model('Song', songSchema);

export default Song;
