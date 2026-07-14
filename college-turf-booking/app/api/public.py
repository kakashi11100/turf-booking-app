from datetime import date
from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession
from app.database import get_db
from app.models.slot import Slot
from app.models.booking import Booking
from app.schemas.booking import BookingCreate, BookingResponse
from app.services.booking_service import create_booking

router = APIRouter(prefix="/api", tags=["public"])

@router.get("/slots")
async def get_slots(date: date = Query(...), db: AsyncSession = Depends(get_db)):
    day_of_week = date.weekday()
    # All slots for this day (no turf filter)
    slots_result = await db.execute(
        select(Slot).where(Slot.day_of_week == day_of_week)
    )
    slots = slots_result.scalars().all()

    # All confirmed bookings for this date
    bookings_result = await db.execute(
        select(Booking).where(Booking.booking_date == date, Booking.status == "confirmed")
    )
    bookings = bookings_result.scalars().all()

    free_slots = []
    for slot in slots:
        is_booked = any(
            (booking.start_time < slot.end_time) and (booking.end_time > slot.start_time)
            for booking in bookings
        )
        free_slots.append({
            "start_time": str(slot.start_time),
            "end_time": str(slot.end_time),
            "available": not is_booked
        })
    return free_slots 

@router.post("/bookings", response_model=BookingResponse, status_code=201)
async def create_new_booking(booking: BookingCreate, db: AsyncSession = Depends(get_db)):
    return await create_booking(db, booking.model_dump())

@router.get("/bookings/{booking_id}", response_model=BookingResponse)
async def get_booking(booking_id: int, db: AsyncSession = Depends(get_db)):
    booking = await db.get(Booking, booking_id)
    if not booking:
        raise HTTPException(status_code=404, detail="Booking not found")
    return booking