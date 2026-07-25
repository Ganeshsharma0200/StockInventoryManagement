import asyncio, asyncpg
async def fix():
    c = await asyncpg.connect(user='postgres', password='Ganeshcool1', database='ai_shorts', host='localhost', port=5432)
    # Fix em dash in titles
    await c.execute("UPDATE shorts SET title = REPLACE(title, chr(8212), '-')")
    # Also fix the title generation in general - replace any non-ASCII
    rows = await c.fetch("SELECT id, title FROM shorts")
    for r in rows:
        clean = r['title'].encode('ascii', 'replace').decode('ascii') if r['title'] else f"short_{r['id']}"
        clean = clean.replace('?', '-').strip()
        await c.execute("UPDATE shorts SET title = $1 WHERE id = $2", clean, r['id'])
        print(f"Short {r['id']}: '{r['title']}' -> '{clean}'")
    await c.close()
asyncio.run(fix())
