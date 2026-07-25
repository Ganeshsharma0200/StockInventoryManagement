import firebase_admin
from firebase_admin import credentials, firestore, auth
from fastapi import FastAPI, APIRouter, HTTPException, Depends, Header
from starlette.middleware.cors import CORSMiddleware
from dotenv import load_dotenv
import os
import logging
from pathlib import Path
from pydantic import BaseModel, Field
from typing import List, Optional
from datetime import datetime
import json

ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / '.env')

# Firebase initialization
cred = credentials.Certificate(ROOT_DIR / 'firebase-key.json')
if not firebase_admin._apps:
    firebase_admin.initialize_app(cred)
db = firestore.client()

# Create the main app
app = FastAPI()
api_router = APIRouter(prefix="/api")

# ============ AUTH MODELS ============
class SignupRequest(BaseModel):
    email: str
    password: str
    name: str

class LoginRequest(BaseModel):
    email: str
    password: str

class AuthResponse(BaseModel):
    uid: str
    email: str
    name: str
    token: str

# ============ SONG & MUSIC MODELS ============
class Song(BaseModel):
    id: Optional[str] = None
    title: str
    artist: str
    mood: str
    genre: str
    language: str
    duration: int
    coverImageUrl: str
    audioUrl: str
    lyrics: str = ""
    playCount: int = 0
    createdAt: datetime = Field(default_factory=datetime.utcnow)

class User(BaseModel):
    id: Optional[str] = None
    email: str
    name: str
    profileImage: str = ""
    createdAt: datetime = Field(default_factory=datetime.utcnow)
    favoriteGenres: List[str] = []
    favoriteMoods: List[str] = []

# ============ HELPER FUNCTIONS ============
def verify_token(authorization: Optional[str] = Header(None)) -> dict:
    """Verify Firebase ID token from Authorization header"""
    if not authorization:
        raise HTTPException(status_code=401, detail="Missing authorization token")
    
    try:
        token = authorization.replace("Bearer ", "")
        decoded_token = auth.verify_id_token(token)
        return decoded_token
    except Exception as e:
        raise HTTPException(status_code=401, detail=f"Invalid token: {str(e)}")

def song_helper(song_doc) -> dict:
    """Convert Firestore document to dict"""
    song_data = song_doc.to_dict()
    song_data['id'] = song_doc.id
    return song_data

# ============ AUTHENTICATION ROUTES ============
@api_router.post("/auth/signup")
async def signup(req: SignupRequest):
    """Create a new user account"""
    try:
        # Create user in Firebase Auth
        user = auth.create_user(
            email=req.email,
            password=req.password,
            display_name=req.name
        )
        
        # Store user data in Firestore
        user_data = {
            "email": req.email,
            "name": req.name,
            "profileImage": "",
            "createdAt": datetime.utcnow().isoformat(),
            "favoriteGenres": [],
            "favoriteMoods": []
        }
        db.collection('users').document(user.uid).set(user_data)
        
        # Generate custom token for immediate login
        custom_token = auth.create_custom_token(user.uid)
        
        return {
            "uid": user.uid,
            "email": req.email,
            "name": req.name,
            "message": "User created successfully"
        }
    except auth.EmailAlreadyExistsError:
        raise HTTPException(status_code=400, detail="Email already exists")
    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e))

@api_router.post("/auth/login")
async def login(req: LoginRequest):
    """Login user (frontend handles auth, this is for reference)"""
    return {
        "message": "Use Firebase SDK on frontend for login",
        "instruction": "Client-side authentication is recommended"
    }

@api_router.get("/auth/user")
async def get_current_user(decoded_token: dict = Depends(verify_token)):
    """Get current authenticated user info"""
    try:
        user_doc = db.collection('users').document(decoded_token['uid']).get()
        if user_doc.exists:
            user_data = user_doc.to_dict()
            user_data['uid'] = decoded_token['uid']
            return user_data
        raise HTTPException(status_code=404, detail="User profile not found")
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@api_router.put("/auth/user/profile")
async def update_user_profile(
    user_data: dict,
    decoded_token: dict = Depends(verify_token)
):
    """Update user profile"""
    try:
        db.collection('users').document(decoded_token['uid']).update(user_data)
        return {"message": "Profile updated successfully"}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

# ============ SONG ROUTES ============
@api_router.get("/")
async def root():
    return {"message": "AI Music Streaming API - Firebase Edition with Auth"}

@api_router.get("/songs")
async def get_songs(mood: Optional[str] = None, genre: Optional[str] = None, language: Optional[str] = None, limit: int = 50):
    """Get all songs with optional filtering"""
    query = db.collection('songs')
    
    if mood:
        query = query.where('mood', '==', mood)
    if genre:
        query = query.where('genre', '==', genre)
    if language:
        query = query.where('language', '==', language)
    
    songs = query.limit(limit).stream()
    return [song_helper(song) for song in songs]

@api_router.get("/songs/trending")
async def get_trending_songs(limit: int = 10):
    """Get trending songs sorted by play count"""
    songs = db.collection('songs').order_by('playCount', direction=firestore.Query.DESCENDING).limit(limit).stream()
    return [song_helper(song) for song in songs]

@api_router.get("/songs/new")
async def get_new_songs(limit: int = 10):
    """Get newly added songs"""
    songs = db.collection('songs').order_by('createdAt', direction=firestore.Query.DESCENDING).limit(limit).stream()
    return [song_helper(song) for song in songs]

@api_router.get("/songs/{song_id}")
async def get_song(song_id: str):
    """Get a specific song"""
    try:
        song = db.collection('songs').document(song_id).get()
        if song.exists:
            return song_helper(song)
        raise HTTPException(status_code=404, detail="Song not found")
    except:
        raise HTTPException(status_code=400, detail="Invalid song ID")

@api_router.put("/songs/{song_id}/play")
async def increment_play_count(song_id: str, decoded_token: dict = Depends(verify_token)):
    """Increment play count for a song (requires auth)"""
    try:
        song_ref = db.collection('songs').document(song_id)
        song = song_ref.get()
        if song.exists:
            current_count = song.get('playCount', 0)
            song_ref.update({'playCount': current_count + 1})
            
            # Track in user history
            history_data = {
                "userId": decoded_token['uid'],
                "songId": song_id,
                "playedAt": datetime.utcnow().isoformat()
            }
            db.collection('listening_history').add(history_data)
            
            return {"message": "Play count updated"}
        raise HTTPException(status_code=404, detail="Song not found")
    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e))

# ============ LIKES ROUTES ============
@api_router.get("/likes")
async def get_liked_songs(decoded_token: dict = Depends(verify_token)):
    """Get user's liked songs"""
    likes = db.collection('likes').where('userId', '==', decoded_token['uid']).stream()
    song_ids = [like.get('songId') for like in likes]
    
    songs = []
    for song_id in song_ids:
        try:
            song = db.collection('songs').document(song_id).get()
            if song.exists:
                songs.append(song_helper(song))
        except:
            continue
    
    return songs

@api_router.post("/likes/{song_id}")
async def like_song(song_id: str, decoded_token: dict = Depends(verify_token)):
    """Like a song"""
    try:
        existing = list(db.collection('likes').where('userId', '==', decoded_token['uid']).where('songId', '==', song_id).stream())
        if len(existing) > 0:
            return {"message": "Already liked"}
        
        like_data = {
            "userId": decoded_token['uid'],
            "songId": song_id,
            "createdAt": datetime.utcnow().isoformat()
        }
        db.collection('likes').add(like_data)
        return {"message": "Song liked"}
    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e))

@api_router.delete("/likes/{song_id}")
async def unlike_song(song_id: str, decoded_token: dict = Depends(verify_token)):
    """Unlike a song"""
    try:
        likes = db.collection('likes').where('userId', '==', decoded_token['uid']).where('songId', '==', song_id).stream()
        for like in likes:
            like.reference.delete()
        return {"message": "Song unliked"}
    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e))

# ============ HISTORY ROUTES ============
@api_router.get("/history")
async def get_history(limit: int = 50, decoded_token: dict = Depends(verify_token)):
    """Get user's listening history"""
    history = db.collection('listening_history').where('userId', '==', decoded_token['uid']).order_by('playedAt', direction=firestore.Query.DESCENDING).limit(limit).stream()
    
    seen = set()
    song_ids = []
    for item in history:
        song_id = item.get('songId')
        if song_id not in seen:
            song_ids.append(song_id)
            seen.add(song_id)
    
    songs = []
    for song_id in song_ids:
        try:
            song = db.collection('songs').document(song_id).get()
            if song.exists:
                songs.append(song_helper(song))
        except:
            continue
    
    return songs

# ============ CATEGORIES ============
@api_router.get("/categories/moods")
async def get_moods():
    """Get all available moods"""
    return ["Sad", "Romantic", "Happy", "Chill", "Relax", "Emotional", "Party", "Sleep", "Meditation", "Workout"]

@api_router.get("/categories/genres")
async def get_genres():
    """Get all available genres"""
    return ["Pop", "Hip Hop", "Rap", "Lo-Fi", "EDM", "Classical", "Instrumental", "Acoustic", "Jazz", "Rock"]

@api_router.get("/categories/languages")
async def get_languages():
    """Get all available languages"""
    return ["Hindi", "Hinglish", "English", "Punjabi", "Bhojpuri", "Urdu"]

# ============ MIDDLEWARE & STARTUP ============
app.include_router(api_router)

app.add_middleware(
    CORSMiddleware,
    allow_credentials=True,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)

logging.basicConfig(level=logging.INFO, format='%(asctime)s - %(name)s - %(levelname)s - %(message)s')
logger = logging.getLogger(__name__)
