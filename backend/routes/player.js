import express from 'express';
import { body, validationResult } from 'express-validator';
import User from '../models/User.js';
import PlayHistory from '../models/PlayHistory.js';
import { authenticate } from '../middleware/auth.js';

const router = express.Router();

/**
 * @route   POST /api/player/update-progress
 * @desc    Update user's playback progress
 * @access  Private
 */
router.post(
  '/update-progress',
  authenticate,
  [
    body('songId').notEmpty().withMessage('Song ID is required'),
    body('position').isNumeric().withMessage('Position must be a number')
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

      const { songId, position } = req.body;

      // Update user's last played song and position
      const user = await User.findByIdAndUpdate(
        req.userId,
        {
          lastPlayedSong: songId,
          lastPlayedPosition: position
        },
        { new: true }
      ).populate('lastPlayedSong');

      res.json({
        success: true,
        message: 'Progress updated successfully',
        data: {
          lastPlayedSong: user.lastPlayedSong,
          lastPlayedPosition: user.lastPlayedPosition
        }
      });
    } catch (error) {
      console.error('Update progress error:', error);
      res.status(500).json({
        success: false,
        message: 'Error updating progress',
        error: error.message
      });
    }
  }
);

/**
 * @route   GET /api/player/last-session
 * @desc    Get user's last playback session
 * @access  Private
 */
router.get('/last-session', authenticate, async (req, res) => {
  try {
    const user = await User.findById(req.userId)
      .populate('lastPlayedSong');

    if (!user.lastPlayedSong) {
      return res.json({
        success: true,
        data: {
          lastPlayedSong: null,
          lastPlayedPosition: 0
        }
      });
    }

    res.json({
      success: true,
      data: {
        lastPlayedSong: user.lastPlayedSong,
        lastPlayedPosition: user.lastPlayedPosition
      }
    });
  } catch (error) {
    console.error('Get last session error:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching last session',
      error: error.message
    });
  }
});

/**
 * @route   POST /api/player/history
 * @desc    Add a song to play history
 * @access  Private
 */
router.post(
  '/history',
  authenticate,
  [
    body('songId').notEmpty().withMessage('Song ID is required')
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

      const { songId } = req.body;

      // Create play history entry
      const historyEntry = new PlayHistory({
        userId: req.userId,
        songId: songId
      });

      await historyEntry.save();

      // Keep only last 50 entries per user
      const historyCount = await PlayHistory.countDocuments({ userId: req.userId });
      if (historyCount > 50) {
        const entriesToDelete = await PlayHistory.find({ userId: req.userId })
          .sort({ playedAt: 1 })
          .limit(historyCount - 50);
        
        const idsToDelete = entriesToDelete.map(entry => entry._id);
        await PlayHistory.deleteMany({ _id: { $in: idsToDelete } });
      }

      res.json({
        success: true,
        message: 'Added to play history'
      });
    } catch (error) {
      console.error('Add to history error:', error);
      res.status(500).json({
        success: false,
        message: 'Error adding to history',
        error: error.message
      });
    }
  }
);

/**
 * @route   GET /api/player/history
 * @desc    Get user's play history
 * @access  Private
 */
router.get('/history', authenticate, async (req, res) => {
  try {
    const { limit = 50 } = req.query;

    const history = await PlayHistory.find({ userId: req.userId })
      .sort({ playedAt: -1 })
      .limit(parseInt(limit))
      .populate('songId');

    // Filter out entries where song might have been deleted
    const validHistory = history.filter(entry => entry.songId !== null);

    res.json({
      success: true,
      data: { history: validHistory }
    });
  } catch (error) {
    console.error('Get history error:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching history',
      error: error.message
    });
  }
});

/**
 * @route   GET /api/player/recently-played
 * @desc    Get user's recently played songs (unique)
 * @access  Private
 */
router.get('/recently-played', authenticate, async (req, res) => {
  try {
    const { limit = 20 } = req.query;

    // Get recent play history
    const history = await PlayHistory.find({ userId: req.userId })
      .sort({ playedAt: -1 })
      .limit(100)
      .populate('songId');

    // Get unique songs
    const uniqueSongs = [];
    const seenSongIds = new Set();

    for (const entry of history) {
      if (entry.songId && !seenSongIds.has(entry.songId._id.toString())) {
        uniqueSongs.push(entry.songId);
        seenSongIds.add(entry.songId._id.toString());
        
        if (uniqueSongs.length >= parseInt(limit)) {
          break;
        }
      }
    }

    res.json({
      success: true,
      data: { songs: uniqueSongs }
    });
  } catch (error) {
    console.error('Get recently played error:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching recently played songs',
      error: error.message
    });
  }
});

export default router;
