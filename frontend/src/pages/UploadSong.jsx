import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Upload, AlertCircle, CheckCircle } from 'lucide-react';
import { songsAPI } from '../services/api';

const UploadSong = () => {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    title: '',
    artist: '',
    driveFileId: '',
    duration: ''
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
    setError('');
    setSuccess(false);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess(false);

    // Validation
    if (!formData.title || !formData.artist || !formData.driveFileId) {
      setError('Please fill in all required fields');
      return;
    }

    setLoading(true);

    try {
      const uploadData = {
        title: formData.title,
        artist: formData.artist,
        driveFileId: formData.driveFileId.trim(),
        ...(formData.duration && { duration: parseInt(formData.duration) })
      };

      await songsAPI.uploadMetadata(uploadData);
      
      setSuccess(true);
      setTimeout(() => {
        navigate('/songs');
      }, 1500);
    } catch (err) {
      setError(err.message || 'Failed to upload song metadata');
    } finally {
      setLoading(false);
    }
  };

  const extractFileIdFromUrl = (url) => {
    // Extract file ID from various Google Drive URL formats
    const patterns = [
      /\/file\/d\/([a-zA-Z0-9_-]+)/,
      /id=([a-zA-Z0-9_-]+)/,
      /^([a-zA-Z0-9_-]+)$/
    ];

    for (const pattern of patterns) {
      const match = url.match(pattern);
      if (match) {
        return match[1];
      }
    }
    return url;
  };

  const handleDriveUrlPaste = (e) => {
    const pastedValue = e.target.value;
    const fileId = extractFileIdFromUrl(pastedValue);
    setFormData({
      ...formData,
      driveFileId: fileId
    });
  };

  return (
    <div className="min-h-screen pb-32">
      {/* Header */}
      <div className="bg-gradient-to-b from-primary-900/20 to-transparent p-8">
        <h1 className="text-4xl font-bold mb-2">Upload Song</h1>
        <p className="text-dark-400">Add music from your Google Drive</p>
      </div>

      <div className="max-w-3xl mx-auto px-4 py-8">
        <div className="card">
          {/* Instructions */}
          <div className="bg-primary-500/10 border border-primary-500/30 rounded-lg p-4 mb-6">
            <h3 className="font-semibold mb-2 flex items-center gap-2">
              <AlertCircle size={20} className="text-primary-500" />
              How to Upload
            </h3>
            <ol className="text-sm text-dark-300 space-y-1 ml-6 list-decimal">
              <li>Upload your audio file to Google Drive</li>
              <li>Right-click the file and select "Get link"</li>
              <li>Set permissions to "Anyone with the link"</li>
              <li>Copy the file ID or full URL</li>
              <li>Paste it below along with song details</li>
            </ol>
          </div>

          {/* Success Message */}
          {success && (
            <div className="bg-green-500/10 border border-green-500 text-green-500 px-4 py-3 rounded-lg mb-6 flex items-center gap-2">
              <CheckCircle size={20} />
              <span>Song uploaded successfully! Redirecting...</span>
            </div>
          )}

          {/* Error Message */}
          {error && (
            <div className="bg-red-500/10 border border-red-500 text-red-500 px-4 py-3 rounded-lg mb-6">
              {error}
            </div>
          )}

          {/* Upload Form */}
          <form onSubmit={handleSubmit} className="space-y-6">
            <div>
              <label htmlFor="title" className="block text-sm font-medium text-dark-300 mb-2">
                Song Title <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                id="title"
                name="title"
                value={formData.title}
                onChange={handleChange}
                className="input-field"
                placeholder="My Favorite Song"
                required
              />
            </div>

            <div>
              <label htmlFor="artist" className="block text-sm font-medium text-dark-300 mb-2">
                Artist Name <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                id="artist"
                name="artist"
                value={formData.artist}
                onChange={handleChange}
                className="input-field"
                placeholder="Artist Name"
                required
              />
            </div>

            <div>
              <label htmlFor="driveFileId" className="block text-sm font-medium text-dark-300 mb-2">
                Google Drive File ID or URL <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                id="driveFileId"
                name="driveFileId"
                value={formData.driveFileId}
                onChange={handleDriveUrlPaste}
                className="input-field font-mono text-sm"
                placeholder="1a2b3c4d5e6f7g8h9i0j or full Drive URL"
                required
              />
              <p className="text-xs text-dark-400 mt-1">
                Paste either the file ID or the full Google Drive URL
              </p>
            </div>

            <div>
              <label htmlFor="duration" className="block text-sm font-medium text-dark-300 mb-2">
                Duration (seconds) <span className="text-dark-500">- Optional</span>
              </label>
              <input
                type="number"
                id="duration"
                name="duration"
                value={formData.duration}
                onChange={handleChange}
                className="input-field"
                placeholder="180"
                min="0"
              />
              <p className="text-xs text-dark-400 mt-1">
                Leave empty if unknown - will be detected during playback
              </p>
            </div>

            <div className="flex gap-4">
              <button
                type="submit"
                disabled={loading}
                className="btn-primary flex-1 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {loading ? (
                  <>
                    <span className="animate-spin inline-block mr-2">⏳</span>
                    Uploading...
                  </>
                ) : (
                  <>
                    <Upload size={20} className="inline mr-2" />
                    Upload Song
                  </>
                )}
              </button>
              <button
                type="button"
                onClick={() => navigate('/songs')}
                className="btn-secondary"
                disabled={loading}
              >
                Cancel
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default UploadSong;
