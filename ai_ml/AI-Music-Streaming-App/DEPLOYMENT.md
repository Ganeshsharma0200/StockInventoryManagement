# 🚀 AI Music App - Deployment Guide

## Firebase Hosting Deployment

### Prerequisites
1. Firebase CLI installed: `npm install -g firebase-tools`
2. Firebase Project created: `ai-music-68fae`
3. Firebase credentials configured

### Step 1: Build Frontend for Web

```bash
cd frontend

# Build Expo web
npm run build

# Or use Expo export
npx expo export --platform web
```

### Step 2: Prepare for Hosting

```bash
# Create dist folder for Firebase
mkdir -p dist

# Copy built files
cp -r .expo/dist/* dist/
```

### Step 3: Deploy to Firebase Hosting

```bash
# Login to Firebase
firebase login

# Deploy frontend
firebase deploy --only hosting

# View deployed app
# Visit: https://ai-music-68fae.web.app
```

### Step 4: Deploy Backend (Cloud Functions - Optional)

For production, deploy FastAPI backend to Google Cloud Run:

```bash
# Install Google Cloud SDK
# https://cloud.google.com/sdk/docs/install

gcloud auth login
gcloud config set project ai-music-68fae

# Create requirements.txt for backend
cd backend
pip freeze > requirements.txt

# Deploy to Cloud Run
gcloud run deploy ai-music-api \
  --source . \
  --platform managed \
  --region us-central1 \
  --allow-unauthenticated
```

### Step 5: Update Frontend API URL

Update `.env` in frontend:

```env
EXPO_PUBLIC_BACKEND_URL=https://ai-music-api-xxxxx.cloudfun.net
```

Then rebuild and redeploy:

```bash
npm run build
firebase deploy --only hosting
```

## Environment Variables

### Frontend (.env)
```
EXPO_PUBLIC_BACKEND_URL=http://localhost:8000  # Local development
# Or for production:
# EXPO_PUBLIC_BACKEND_URL=https://your-backend-url.cloudfun.net
```

### Backend (.env)
```
MONGO_URL=mongodb://localhost:27017  # For local MongoDB
# Or use MongoDB Atlas for production
```

## Database Setup (Firestore)

✅ Already configured at: `ai-music-68fae`

Firestore collections:
- `songs` - All music tracks
- `users` - User profiles
- `likes` - User liked songs
- `listening_history` - User playback history
- `playlists` - User playlists

## Security Rules (Firestore)

Create security rules in Firebase Console:

```
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    
    // Public read for songs and categories
    match /songs/{document=**} {
      allow read: if true;
      allow write: if false;
    }
    
    // Users can read/write own profile
    match /users/{uid} {
      allow read, write: if request.auth.uid == uid;
    }
    
    // Authenticated users can like songs
    match /likes/{document=**} {
      allow read, write: if request.auth != null;
    }
    
    // Authenticated users can track history
    match /listening_history/{document=**} {
      allow read, write: if request.auth != null;
    }
  }
}
```

## Monitoring & Logs

```bash
# View Firebase logs
firebase functions:log

# View hosting logs
firebase hosting:log

# View Firestore metrics
# https://console.firebase.google.com/project/ai-music-68fae/firestore
```

## Production Checklist

- [ ] Environment variables configured
- [ ] Firestore security rules applied
- [ ] Firebase Authentication enabled
- [ ] Backend deployed to Cloud Run/Functions
- [ ] Frontend built and deployed
- [ ] CORS headers configured
- [ ] API endpoints tested
- [ ] Database backups scheduled
- [ ] Error logging configured
- [ ] Analytics enabled

## Rollback

```bash
# Revert to previous deployment
firebase hosting:channels:list
firebase hosting:clone <channel-name> live
```

## Support

- Firebase Console: https://console.firebase.google.com
- Project: ai-music-68fae
- Documentation: https://firebase.google.com/docs
