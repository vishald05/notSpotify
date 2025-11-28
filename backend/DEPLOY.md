# Render deployment configuration
# https://render.com

# To deploy:
# 1. Create a new Web Service on Render
# 2. Connect your GitHub repository
# 3. Use the following settings:

# Build Command:
npm install

# Start Command:
npm start

# Environment Variables (add these in Render dashboard):
# MONGO_URI=<your_mongodb_atlas_connection_string>
# JWT_SECRET=<your_secret_key>
# PORT=5000
# NODE_ENV=production
# GOOGLE_CLIENT_ID=<your_google_client_id>
# GOOGLE_CLIENT_SECRET=<your_google_client_secret>
# GOOGLE_REFRESH_TOKEN=<your_google_refresh_token>
# GOOGLE_DRIVE_REDIRECT_URI=<your_production_callback_url>
# FRONTEND_URL=<your_frontend_url>
