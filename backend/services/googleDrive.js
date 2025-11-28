import { google } from 'googleapis';
import axios from 'axios';

class GoogleDriveService {
  constructor() {
    this.oauth2Client = new google.auth.OAuth2(
      process.env.GOOGLE_CLIENT_ID,
      process.env.GOOGLE_CLIENT_SECRET,
      process.env.GOOGLE_DRIVE_REDIRECT_URI
    );

    // Set credentials if refresh token is available
    if (process.env.GOOGLE_REFRESH_TOKEN) {
      this.oauth2Client.setCredentials({
        refresh_token: process.env.GOOGLE_REFRESH_TOKEN
      });
    }

    this.drive = google.drive({ version: 'v3', auth: this.oauth2Client });
  }

  /**
   * Validate if a Google Drive file exists and is accessible
   * @param {string} fileId - Google Drive file ID
   * @returns {Promise<Object>} File metadata
   */
  async validateFile(fileId) {
    try {
      const response = await this.drive.files.get({
        fileId: fileId,
        fields: 'id, name, mimeType, size, webContentLink, webViewLink'
      });

      const file = response.data;

      // Check if it's an audio file
      const audioMimeTypes = [
        'audio/mpeg',
        'audio/mp3',
        'audio/wav',
        'audio/flac',
        'audio/ogg',
        'audio/aac',
        'audio/x-m4a'
      ];

      if (!audioMimeTypes.includes(file.mimeType)) {
        throw new Error('File is not a supported audio format');
      }

      return file;
    } catch (error) {
      if (error.code === 404) {
        throw new Error('File not found in Google Drive');
      }
      if (error.code === 403) {
        throw new Error('Access denied to Google Drive file');
      }
      throw new Error(`Failed to validate file: ${error.message}`);
    }
  }

  /**
   * Generate a streaming URL for a Google Drive file
   * @param {string} fileId - Google Drive file ID
   * @returns {Promise<Object>} Stream URL and expiry time
   */
  async getStreamUrl(fileId) {
    try {
      // Make the file publicly accessible (if not already)
      await this.makeFilePublic(fileId);

      // Generate direct download link
      // This URL will stream the file without forcing download
      const streamUrl = `https://www.googleapis.com/drive/v3/files/${fileId}?alt=media&key=${process.env.GOOGLE_CLIENT_ID}`;

      // Alternative: Use webContentLink for simpler access
      const fileData = await this.drive.files.get({
        fileId: fileId,
        fields: 'webContentLink'
      });

      // The streaming URL (expires based on Google's policy, typically doesn't expire if file is public)
      const publicStreamUrl = `https://drive.google.com/uc?export=download&id=${fileId}`;

      // For authenticated streaming with access token
      const { token } = await this.oauth2Client.getAccessToken();

      return {
        streamUrl: publicStreamUrl,
        authenticatedUrl: streamUrl,
        accessToken: token,
        expiry: new Date(Date.now() + 3600 * 1000) // 1 hour from now
      };
    } catch (error) {
      throw new Error(`Failed to generate stream URL: ${error.message}`);
    }
  }

  /**
   * Make a Google Drive file publicly accessible
   * @param {string} fileId - Google Drive file ID
   */
  async makeFilePublic(fileId) {
    try {
      await this.drive.permissions.create({
        fileId: fileId,
        requestBody: {
          role: 'reader',
          type: 'anyone'
        }
      });
    } catch (error) {
      // If already public, this will fail but it's okay
      console.log(`File ${fileId} might already be public or permission creation failed`);
    }
  }

  /**
   * Get file metadata including duration (if available)
   * @param {string} fileId - Google Drive file ID
   * @returns {Promise<Object>} File metadata
   */
  async getFileMetadata(fileId) {
    try {
      const response = await this.drive.files.get({
        fileId: fileId,
        fields: 'id, name, mimeType, size, createdTime, modifiedTime, videoMediaMetadata'
      });

      return response.data;
    } catch (error) {
      throw new Error(`Failed to get file metadata: ${error.message}`);
    }
  }

  /**
   * Check if stream URL is still valid
   * @param {string} url - Stream URL to check
   * @returns {Promise<boolean>} True if valid
   */
  async isStreamUrlValid(url) {
    try {
      const response = await axios.head(url, { timeout: 5000 });
      return response.status === 200;
    } catch (error) {
      return false;
    }
  }

  /**
   * Get authorization URL for OAuth2 flow
   * @returns {string} Authorization URL
   */
  getAuthUrl() {
    const scopes = [
      'https://www.googleapis.com/auth/drive.readonly',
      'https://www.googleapis.com/auth/drive.file'
    ];

    return this.oauth2Client.generateAuthUrl({
      access_type: 'offline',
      scope: scopes
    });
  }

  /**
   * Get access token from authorization code
   * @param {string} code - Authorization code
   * @returns {Promise<Object>} Tokens
   */
  async getTokenFromCode(code) {
    const { tokens } = await this.oauth2Client.getToken(code);
    this.oauth2Client.setCredentials(tokens);
    return tokens;
  }
}

export default new GoogleDriveService();
