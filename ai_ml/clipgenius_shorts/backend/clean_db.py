"""Clean all old videos and reset for fresh testing."""
import asyncio
import asyncpg

async def clean():
    c = await asyncpg.connect(
        user='postgres', password='Ganeshcool1',
        database='ai_shorts', host='localhost', port=5432
    )
    # Delete all shorts first (foreign key)
    await c.execute('DELETE FROM shorts')
    # Delete all videos
    await c.execute('DELETE FROM videos')
    # Reset usage counter
    await c.execute('UPDATE users SET videos_used_this_month = 0')
    
    print("All videos and shorts deleted. Usage reset to 0.")
    print("Ready for fresh upload!")
    await c.close()

asyncio.run(clean())
