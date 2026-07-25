import asyncio, asyncpg
async def fix():
    c = await asyncpg.connect(user='postgres', password='Ganeshcool1', database='ai_shorts', host='localhost', port=5432)
    await c.execute("UPDATE videos SET status = 'completed' WHERE id = 12")
    await c.execute("UPDATE videos SET status = 'completed' WHERE id = 11")
    print("Videos marked as completed!")
    await c.close()
asyncio.run(fix())
