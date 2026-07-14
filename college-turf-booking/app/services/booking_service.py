from sqlalchemy import select, func
from sqlalchemy.ext.asyncio import AsyncSession
from fastapi import HTTPException
from app.models.booking import Booking

async def create_booking(db: AsyncSession, booking_data: dict) -> Booking:
    async with db.begin():
        stmt = select(Booking).where(
            Booking.booking_date == booking_data['booking_date'],
            Booking.status == 'confirmed',
            Booking.start_time < booking_data['end_time'],
            Booking.end_time > booking_data['start_time']
        ).with_for_update()
        
        result = await db.execute(stmt)
        if result.scalars().first():
            raise HTTPException(status_code=409, detail="Slot already booked")

        booking = Booking(**booking_data)
        db.add(booking)
        await db.flush()
        return booking