import asyncio
from datetime import time
from sqlalchemy import select
from app.database import async_session
from app.models.slot import Slot

async def seed():
    async with async_session() as db:
        result = await db.execute(select(Slot.id).limit(1))
        if result.scalar():
            print("Already seeded.")
            return

        # Monday=0 .. Saturday=5, 4 PM to 8 PM
        for day in range(0, 6):
            for hour in range(16, 20):
                db.add(Slot(
                    day_of_week=day,
                    start_time=time(hour, 0),
                    end_time=time(hour+1, 0)
                ))
        await db.commit()
        print("Seeded.")

asyncio.run(seed())