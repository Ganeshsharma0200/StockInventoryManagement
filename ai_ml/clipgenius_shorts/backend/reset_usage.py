import asyncio
import asyncpg

async def fix():
    c = await asyncpg.connect(user='postgres', password='Ganeshcool1', database='ai_shorts', host='localhost', port=5432)
    await c.execute('UPDATE users SET videos_used_this_month = 0')
    users = await c.fetch('SELECT id, email, videos_used_this_month, plan FROM users')
    for u in users:
        print(f"User {u['id']}: {u['email']} | plan={u['plan']} | videos_used={u['videos_used_this_month']}")
    await c.close()

asyncio.run(fix())
