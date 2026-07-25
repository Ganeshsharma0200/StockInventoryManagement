import asyncio, asyncpg
async def check():
    c = await asyncpg.connect(user='postgres', password='Ganeshcool1', database='ai_shorts', host='localhost', port=5432)
    videos = await c.fetch("SELECT id, title, status, duration_seconds FROM videos ORDER BY id DESC")
    for v in videos:
        print(f"Video {v['id']}: {v['title']} | status={v['status']} | duration={v['duration_seconds']}")
    shorts = await c.fetch("SELECT id, video_id, title, viral_score, status, s3_key FROM shorts ORDER BY id DESC")
    print(f"\nShorts: {len(shorts)}")
    for s in shorts:
        print(f"  Short {s['id']}: {s['title']} | score={s['viral_score']} | status={s['status']} | key={s['s3_key']}")
    await c.close()
asyncio.run(check())
