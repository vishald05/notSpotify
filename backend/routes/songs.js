import express from 'express';
import { body, validationResult } from 'express-validator';
import Song from '../models/Song.js';
import { authenticate } from '../middleware/auth.js';
import googleDriveService from '../services/googleDrive.js';

const router = express.Router();

/**
 * @route   POST /api/songs/upload-metadata
 * @desc    Upload song metadata with Google Drive file ID
 * @access  Private
 */
router.post(
  '/upload-metadata',
  authenticate,
  [
    body('title').trim().notEmpty().withMessage('Song title is required'),
    body('artist').trim().notEmpty().withMessage('Artist name is required'),
    body('driveFileId').trim().notEmpty().withMessage('Google Drive file ID is required'),
    body('duration').optional().isNumeric().withMessage('Duration must be a number')
  ],
  async (req, res) => {
    try {
      // Check for validation errors
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({ 
          success: false, 
          errors: errors.array() 
        });
      }

      const { title, artist, driveFileId, duration } = req.body;

      // Check if song with this Drive ID already exists
      const existingSong = await Song.findOne({ driveFileId });
      if (existingSong) {
        return res.status(400).json({
          success: false,
          message: 'A song with this Google Drive file ID already exists'
        });
      }

      // Validate Google Drive file
      try {
        await googleDriveService.validateFile(driveFileId);
      } catch (error) {
        return res.status(400).json({
          success: false,
          message: error.message
        });
      }

      // Generate initial stream URL
      const { streamUrl, expiry } = await googleDriveService.getStreamUrl(driveFileId);

      // Create song document
      const song = new Song({
        title,
        artist,
        duration: duration || 0,
        driveFileId,
        streamUrl,
        streamUrlExpiry: expiry,
        uploadedBy: req.userId
      });

      await song.save();

      // Populate uploadedBy field
      await song.populate('uploadedBy', 'username email');

      res.status(201).json({
        success: true,
        message: 'Song metadata uploaded successfully',
        data: { song }
      });
    } catch (error) {
      console.error('Upload error:', error);
      res.status(500).json({
        success: false,
        message: 'Error uploading song metadata',
        error: error.message
      });
    }
  }
);

/**
 * @route   GET /api/songs
 * @desc    Get all songs
 * @access  Private
 */
router.get('/', authenticate, async (req, res) => {
  try {
    const { search, sortBy = 'createdAt', order = 'desc', limit = 50, page = 1 } = req.query;

    const query = {};

    // Search functionality
    if (search) {
      query.$or = [
        { title: { $regex: search, $options: 'i' } },
        { artist: { $regex: search, $options: 'i' } }
      ];
    }

    // Build sort object
    const sort = {};
    sort[sortBy] = order === 'asc' ? 1 : -1;

    // Pagination
    const skip = (parseInt(page) - 1) * parseInt(limit);

    const songs = await Song.find(query)
      .sort(sort)
      .limit(parseInt(limit))
      .skip(skip)
      .populate('uploadedBy', 'username email');

    const total = await Song.countDocuments(query);

    res.json({
      success: true,
      data: {
        songs,
        pagination: {
          total,
          page: parseInt(page),
          pages: Math.ceil(total / parseInt(limit)),
          limit: parseInt(limit)
        }
      }
    });
  } catch (error) {
    console.error('Get songs error:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching songs',
      error: error.message
    });
  }
});

/**
 * @route   GET /api/songs/:id
 * @desc    Get single song by ID
 * @access  Private
 */
router.get('/:id', authenticate, async (req, res) => {
  try {
    const song = await Song.findById(req.params.id)
      .populate('uploadedBy', 'username email');

    if (!song) {
      return res.status(404).json({
        success: false,
        message: 'Song not found'
      });
    }

    res.json({
      success: true,
      data: { song }
    });
  } catch (error) {
    console.error('Get song error:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching song',
      error: error.message
    });
  }
});

/**
 * @route   GET /api/songs/:id/stream-url
 * @desc    Get streaming URL for a song
 * @access  Private
 */
router.get('/:id/stream-url', authenticate, async (req, res) => {
  try {
    const song = await Song.findById(req.params.id);

    if (!song) {
      return res.status(404).json({
        success: false,
        message: 'Song not found'
      });
    }

    // Check if existing stream URL is still valid
    const now = new Date();
    const needsRefresh = !song.streamUrl || 
                         !song.streamUrlExpiry || 
                         song.streamUrlExpiry < now;

    if (needsRefresh) {
      // Generate new stream URL
      const { streamUrl, expiry } = await googleDriveService.getStreamUrl(song.driveFileId);
      
      song.streamUrl = streamUrl;
      song.streamUrlExpiry = expiry;
      await song.save();
    }

    // Increment play count
    song.playCount += 1;
    await song.save();

    res.json({
      success: true,
      data: {
        streamUrl: song.streamUrl,
        expiresAt: song.streamUrlExpiry
      }
    });
  } catch (error) {
    console.error('Get stream URL error:', error);
    res.status(500).json({
      success: false,
      message: 'Error generating stream URL',
      error: error.message
    });
  }
});

/**
 * @route   DELETE /api/songs/:id
 * @desc    Delete a song
 * @access  Private
 */
router.delete('/:id', authenticate, async (req, res) => {
  try {
    const song = await Song.findById(req.params.id);

    if (!song) {
      return res.status(404).json({
        success: false,
        message: 'Song not found'
      });
    }

    // Check if user owns the song
    if (song.uploadedBy.toString() !== req.userId.toString()) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to delete this song'
      });
    }

    await song.deleteOne();

    res.json({
      success: true,
      message: 'Song deleted successfully'
    });
  } catch (error) {
    console.error('Delete song error:', error);
    res.status(500).json({
      success: false,
      message: 'Error deleting song',
      error: error.message
    });
  }
});

/**
 * @route   PUT /api/songs/:id
 * @desc    Update song metadata
 * @access  Private
 */
router.put('/:id', authenticate, async (req, res) => {
  try {
    const { title, artist, duration } = req.body;
    
    const song = await Song.findById(req.params.id);

    if (!song) {
      return res.status(404).json({
        success: false,
        message: 'Song not found'
      });
    }

    // Check if user owns the song
    if (song.uploadedBy.toString() !== req.userId.toString()) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to update this song'
      });
    }

    // Update fields
    if (title) song.title = title;
    if (artist) song.artist = artist;
    if (duration) song.duration = duration;

    await song.save();

    res.json({
      success: true,
      message: 'Song updated successfully',
      data: { song }
    });
  } catch (error) {
    console.error('Update song error:', error);
    res.status(500).json({
      success: false,
      message: 'Error updating song',
      error: error.message
    });
  }
});

export default router;
