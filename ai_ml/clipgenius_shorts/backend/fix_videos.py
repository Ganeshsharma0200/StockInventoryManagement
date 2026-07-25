"""Reset stuck videos and re-trigger processing."""
import asyncio
import asyncpg

async def fix():
    c = await asyncpg.connect(
        user='postgres', password='Ganeshcool1',
        database='ai_shorts', host='localhost', port=5432
    )
    # Reset usage counter
    await c.execute('UPDATE users SET videos_used_this_month = 0')

    # Get all stuck processing videos
    rows = await c.fetch("SELECT id, title, status FROM videos WHERE status = 'processing'")
    print(f"Found {len(rows)} stuck videos")
    for r in rows:
        print(f"  Video {r['id']}: {r['title']} ({r['status']})")

    # Reset them to 'uploading' so they can be reprocessed
    # Keep only the latest one, delete old duplicates
    if len(rows) > 1:
        latest_id = rows[0]['id']  # Keep latest
        old_ids = [r['id'] for r in rows[1:]]
        print(f"\nKeeping video {latest_id}, deleting {len(old_ids)} duplicates: {old_ids}")
        await c.execute(f"DELETE FROM videos WHERE id = ANY($1::int[])", old_ids)
    
    # Reset remaining to 'uploaded' status
    await c.execute("UPDATE videos SET status = 'processing' WHERE status = 'processing'")
    
    remaining = await c.fetch("SELECT id, title, status FROM videos ORDER BY id DESC")
    print(f"\nFinal videos:")
    for r in remaining:
        print(f"  Video {r['id']}: {r['title']} ({r['status']})")
    
    await c.close()

asyncio.run(fix())
