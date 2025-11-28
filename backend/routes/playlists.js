import express from 'express';
import { body, validationResult } from 'express-validator';
import Playlist from '../models/Playlist.js';
import User from '../models/User.js';
import { authenticate } from '../middleware/auth.js';

const router = express.Router();

/**
 * @route   POST /api/playlists
 * @desc    Create a new playlist
 * @access  Private
 */
router.post(
  '/',
  authenticate,
  [
    body('name').trim().notEmpty().withMessage('Playlist name is required'),
    body('description').optional().trim(),
    body('isPublic').optional().isBoolean()
  ],
  async (req, res) => {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({ 
          success: false, 
          errors: errors.array() 
        });
      }

      const { name, description, isPublic } = req.body;

      const playlist = new Playlist({
        name,
        description: description || '',
        isPublic: isPublic || false,
        userId: req.userId,
        songs: []
      });

      await playlist.save();

      // Add playlist to user's playlists
      await User.findByIdAndUpdate(
        req.userId,
        { $push: { playlists: playlist._id } }
      );

      res.status(201).json({
        success: true,
        message: 'Playlist created successfully',
        data: { playlist }
      });
    } catch (error) {
      console.error('Create playlist error:', error);
      res.status(500).json({
        success: false,
        message: 'Error creating playlist',
        error: error.message
      });
    }
  }
);

/**
 * @route   GET /api/playlists
 * @desc    Get all playlists for current user
 * @access  Private
 */
router.get('/', authenticate, async (req, res) => {
  try {
    const playlists = await Playlist.find({ userId: req.userId })
      .populate('songs')
      .sort({ createdAt: -1 });

    res.json({
      success: true,
      data: { playlists }
    });
  } catch (error) {
    console.error('Get playlists error:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching playlists',
      error: error.message
    });
  }
});

/**
 * @route   GET /api/playlists/:id
 * @desc    Get single playlist by ID
 * @access  Private
 */
router.get('/:id', authenticate, async (req, res) => {
  try {
    const playlist = await Playlist.findById(req.params.id)
      .populate('songs')
      .populate('userId', 'username email');

    if (!playlist) {
      return res.status(404).json({
        success: false,
        message: 'Playlist not found'
      });
    }

    // Check if user has access (owner or public playlist)
    if (playlist.userId._id.toString() !== req.userId.toString() && !playlist.isPublic) {
      return res.status(403).json({
        success: false,
        message: 'Access denied to this playlist'
      });
    }

    res.json({
      success: true,
      data: { playlist }
    });
  } catch (error) {
    console.error('Get playlist error:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching playlist',
      error: error.message
    });
  }
});

/**
 * @route   PUT /api/playlists/:id
 * @desc    Update playlist (name, description, or add/remove songs)
 * @access  Private
 */
router.put('/:id', authenticate, async (req, res) => {
  try {
    const { name, description, isPublic, addSong, removeSong } = req.body;

    const playlist = await Playlist.findById(req.params.id);

    if (!playlist) {
      return res.status(404).json({
        success: false,
        message: 'Playlist not found'
      });
    }

    // Check ownership
    if (playlist.userId.toString() !== req.userId.toString()) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to update this playlist'
      });
    }

    // Update basic fields
    if (name) playlist.name = name;
    if (description !== undefined) playlist.description = description;
    if (isPublic !== undefined) playlist.isPublic = isPublic;

    // Add song to playlist
    if (addSong) {
      if (!playlist.songs.includes(addSong)) {
        playlist.songs.push(addSong);
      }
    }

    // Remove song from playlist
    if (removeSong) {
      playlist.songs = playlist.songs.filter(
        songId => songId.toString() !== removeSong
      );
    }

    await playlist.save();
    await playlist.populate('songs');

    res.json({
      success: true,
      message: 'Playlist updated successfully',
      data: { playlist }
    });
  } catch (error) {
    console.error('Update playlist error:', error);
    res.status(500).json({
      success: false,
      message: 'Error updating playlist',
      error: error.message
    });
  }
});

/**
 * @route   DELETE /api/playlists/:id
 * @desc    Delete a playlist
 * @access  Private
 */
router.delete('/:id', authenticate, async (req, res) => {
  try {
    const playlist = await Playlist.findById(req.params.id);

    if (!playlist) {
      return res.status(404).json({
        success: false,
        message: 'Playlist not found'
      });
    }

    // Check ownership
    if (playlist.userId.toString() !== req.userId.toString()) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to delete this playlist'
      });
    }

    // Remove from user's playlists
    await User.findByIdAndUpdate(
      req.userId,
      { $pull: { playlists: playlist._id } }
    );

    await playlist.deleteOne();

    res.json({
      success: true,
      message: 'Playlist deleted successfully'
    });
  } catch (error) {
    console.error('Delete playlist error:', error);
    res.status(500).json({
      success: false,
      message: 'Error deleting playlist',
      error: error.message
    });
  }
});

export default router;
