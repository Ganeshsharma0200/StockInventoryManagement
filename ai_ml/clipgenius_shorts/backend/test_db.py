"""Drop and recreate all tables from SQLAlchemy models."""
import asyncio
import sys
import os

sys.path.insert(0, os.path.dirname(__file__))

async def setup():
    from app.infrastructure.db.database import Base, engine
    from app.models.user import User
    from app.models.video import Video
    from app.models.short import Short
    
    async with engine.begin() as conn:
        await conn.run_sync(Base.metadata.drop_all)
        print('Dropped all tables')
        await conn.run_sync(Base.metadata.create_all)
        print('Created all tables from SQLAlchemy models')
    
    import asyncpg
    c = await asyncpg.connect(user='postgres', password='Ganeshcool1', database='ai_shorts', host='localhost', port=5432)
    tables = await c.fetch("SELECT tablename FROM pg_tables WHERE schemaname='public'")
    for t in tables:
        cols = await c.fetch(f"SELECT column_name FROM information_schema.columns WHERE table_name='{t['tablename']}' ORDER BY ordinal_position")
        print(f'Table: {t["tablename"]} -> {", ".join(c["column_name"] for c in cols)}')
    await c.close()
    await engine.dispose()

asyncio.run(setup())
