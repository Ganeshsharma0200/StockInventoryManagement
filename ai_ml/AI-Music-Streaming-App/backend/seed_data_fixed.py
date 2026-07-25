import asyncio
from motor.motor_asyncio import AsyncIOMotorClient
import os
from dotenv import load_dotenv
from pathlib import Path
from datetime import datetime

ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / '.env')

# Sample songs data with real audio URLs
SAMPLE_SONGS = [
    {
        "title": "Midnight Dreams",
        "artist": "AI Harmony",
        "mood": "Chill",
        "genre": "Lo-Fi",
        "language": "English",
        "duration": 180,
        "coverImageUrl": "https://images.unsplash.com/photo-1470225620780-dba8ba36b745?w=500&h=500&fit=crop",
        "audioUrl": "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-1.mp3",
        "lyrics": "Under the starlit sky, we dream tonight...",
        "playCount": 1234,
        "createdAt": datetime.utcnow()
    },
    {
        "title": "Sunset Vibes",
        "artist": "AI Beats",
        "mood": "Happy",
        "genre": "Pop",
        "language": "English",
        "duration": 195,
        "coverImageUrl": "https://images.unsplash.com/photo-1506157786151-b8491531f063?w=500&h=500&fit=crop",
        "audioUrl": "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-2.mp3",
        "lyrics": "Dancing through the golden hour...",
        "playCount": 987,
        "createdAt": datetime.utcnow()
    },
    {
        "title": "Urban Pulse",
        "artist": "Neural Beats",
        "mood": "Party",
        "genre": "Hip Hop",
        "language": "Hinglish",
        "duration": 210,
        "coverImageUrl": "https://images.unsplash.com/photo-1493225457124-a3eb161ffa5f?w=500&h=500&fit=crop",
        "audioUrl": "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-3.mp3",
        "lyrics": "City lights and neon nights...",
        "playCount": 2341,
        "createdAt": datetime.utcnow()
    },
    {
        "title": "Rainy Day Blues",
        "artist": "AI Soul",
        "mood": "Sad",
        "genre": "Jazz",
        "language": "English",
        "duration": 240,
        "coverImageUrl": "https://images.unsplash.com/photo-1428908728789-d2de25dbd4e2?w=500&h=500&fit=crop",
        "audioUrl": "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-4.mp3",
        "lyrics": "Rain drops falling on my window...",
        "playCount": 654,
        "createdAt": datetime.utcnow()
    },
    {
        "title": "Love Melody",
        "artist": "Romantic AI",
        "mood": "Romantic",
        "genre": "Acoustic",
        "language": "Hindi",
        "duration": 225,
        "coverImageUrl": "https://images.unsplash.com/photo-1511379938547-c1f69419868d?w=500&h=500&fit=crop",
        "audioUrl": "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-5.mp3",
        "lyrics": "Dil ki baatein, pyaar ki raatein...",
        "playCount": 1789,
        "createdAt": datetime.utcnow()
    },
    {
        "title": "Workout Beast",
        "artist": "Energy AI",
        "mood": "Workout",
        "genre": "EDM",
        "language": "English",
        "duration": 180,
        "coverImageUrl": "https://images.unsplash.com/photo-1571902943202-507ec2618e8f?w=500&h=500&fit=crop",
        "audioUrl": "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-6.mp3",
        "lyrics": "Push harder, go faster, never stop...",
        "playCount": 3421,
        "createdAt": datetime.utcnow()
    },
    {
        "title": "Peace of Mind",
        "artist": "Zen AI",
        "mood": "Meditation",
        "genre": "Instrumental",
        "language": "English",
        "duration": 300,
        "coverImageUrl": "https://images.unsplash.com/photo-1506126613408-eca07ce68773?w=500&h=500&fit=crop",
        "audioUrl": "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-7.mp3",
        "lyrics": "Breathe in, breathe out, find your center...",
        "playCount": 892,
        "createdAt": datetime.utcnow()
    },
    {
        "title": "Night Drive",
        "artist": "Synth AI",
        "mood": "Chill",
        "genre": "Electronic",
        "language": "English",
        "duration": 200,
        "coverImageUrl": "https://images.unsplash.com/photo-1514320291840-2e0a9bf2a9ae?w=500&h=500&fit=crop",
        "audioUrl": "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-8.mp3",
        "lyrics": "Cruising through the empty streets...",
        "playCount": 1567,
        "createdAt": datetime.utcnow()
    },
    {
        "title": "Emotional Journey",
        "artist": "Deep AI",
        "mood": "Emotional",
        "genre": "Classical",
        "language": "Urdu",
        "duration": 270,
        "coverImageUrl": "https://images.unsplash.com/photo-1507838153414-b4b713384a76?w=500&h=500&fit=crop",
        "audioUrl": "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-9.mp3",
        "lyrics": "Dard bhari yeh kahani...",
        "playCount": 723,
        "createdAt": datetime.utcnow()
    },
    {
        "title": "Sleep Soundly",
        "artist": "Dream AI",
        "mood": "Sleep",
        "genre": "Ambient",
        "language": "English",
        "duration": 360,
        "coverImageUrl": "https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?w=500&h=500&fit=crop",
        "audioUrl": "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-10.mp3",
        "lyrics": "Close your eyes, drift away...",
        "playCount": 2156,
        "createdAt": datetime.utcnow()
    },
]

async def seed_database():
    """Seed the database with sample songs"""
    mongo_url = os.environ['MONGO_URL']
    client = AsyncIOMotorClient(mongo_url)
    db = client[os.environ['DB_NAME']]
    
    try:
        # Clear existing songs
        await db.songs.delete_many({})
        print("Cleared existing songs")
        
        # Insert sample songs
        result = await db.songs.insert_many(SAMPLE_SONGS)
        print(f"Inserted {len(result.inserted_ids)} songs")
        
        # Verify
        count = await db.songs.count_documents({})
        print(f"Total songs in database: {count}")
        
    except Exception as e:
        print(f"Error seeding database: {e}")
    finally:
        client.close()

if __name__ == "__main__":
    asyncio.run(seed_database())
