# AI Music App

AI Music App is a full-stack music streaming prototype with an Expo React Native frontend and a FastAPI backend connected to Firebase/Firestore.

## Features

- Browse trending and newly generated songs
- Filter music by mood, genre, and language
- Play remote audio tracks with Expo AV
- Firebase-backed song, user, likes, and history APIs
- Expo web/mobile development workflow

## Project Structure

```text
.
├── backend/      # FastAPI API and Firebase/Firestore scripts
├── frontend/     # Expo React Native app
├── assets/       # Root app assets
└── android/      # Native Android project files
```

## Prerequisites

- Node.js and npm
- Python 3.11+
- Firebase project with Firestore enabled
- Firebase service account JSON for the backend

## Setup

Install root and frontend dependencies:

```powershell
npm install
cd frontend
npm install
cd ..
```

Create environment files:

```powershell
Copy-Item backend\.env.example backend\.env
Copy-Item frontend\.env.example frontend\.env
```

Add your Firebase Admin service account file at:

```text
backend/firebase-key.json
```

That file is intentionally ignored by Git.

Install backend dependencies:

```powershell
python -m venv .venv
.\.venv\Scripts\python.exe -m pip install -r backend\requirements.txt
```

## Run Locally

Start the backend API:

```powershell
cd backend
..\.venv\Scripts\python.exe -m uvicorn server:app --host 127.0.0.1 --port 8000
```

In another terminal, start the frontend:

```powershell
cd frontend
npm run web
```

Default local URLs:

- Frontend: `http://localhost:8081`
- Backend API: `http://127.0.0.1:8000/api/`

## Seed Data

After configuring Firebase credentials, you can seed sample songs:

```powershell
cd backend
..\.venv\Scripts\python.exe seed_data_fixed.py
```

## Notes

- Do not commit `.env` files or `backend/firebase-key.json`.
- The frontend expects `EXPO_PUBLIC_BACKEND_URL` to point to the FastAPI server.
- For Android emulator testing, use a reachable host IP instead of `localhost` when needed.
