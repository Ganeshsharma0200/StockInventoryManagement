import asyncio
import firebase_admin
from firebase_admin import credentials, firestore
from motor.motor_asyncio import AsyncIOMotorClient
import os
from dotenv import load_dotenv
from pathlib import Path
from datetime import datetime

ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / '.env')

# Firebase initialization
cred = credentials.Certificate(ROOT_DIR / 'firebase-key.json')
firebase_admin.initialize_app(cred)
db = firestore.client()

async def migrate_to_firestore():
    """Migrate songs from MongoDB to Firestore"""
    
    # MongoDB connection
    mongo_url = os.environ.get('MONGO_URL', 'mongodb://localhost:27017')
    client = AsyncIOMotorClient(mongo_url)
    mongo_db = client[os.environ.get('DB_NAME', 'ai_music')]
    
    try:
        # Get songs from MongoDB
        songs_cursor = mongo_db.songs.find({})
        songs = await songs_cursor.to_list(length=None)
        
        print(f"Found {len(songs)} songs in MongoDB")
        
        # Clear existing Firestore data
        docs = db.collection('songs').stream()
        for doc in docs:
            doc.reference.delete()
        print("Cleared existing songs in Firestore")
        
        # Migrate songs
        batch = db.batch()
        for i, song in enumerate(songs):
            if '_id' in song:
                del song['_id']
            
            # Convert datetime to ISO format if needed
            if 'createdAt' in song and isinstance(song['createdAt'], datetime):
                song['createdAt'] = song['createdAt'].isoformat()
            
            batch.set(db.collection('songs').document(), song)
            
            if (i + 1) % 500 == 0:
                batch.commit()
                batch = db.batch()
                print(f"Migrated {i + 1} songs...")
        
        # Commit remaining
        batch.commit()
        
        # Verify
        docs = db.collection('songs').stream()
        count = len(list(docs))
        print(f"Successfully migrated {count} songs to Firestore!")
        
    except Exception as e:
        print(f"Error during migration: {e}")
    finally:
        client.close()

if __name__ == "__main__":
    asyncio.run(migrate_to_firestore())
