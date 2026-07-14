from datetime import date
from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession
from app.database import get_db
from app.models.booking import Booking
from app.core.security import create_access_token, get_current_admin
from app.config import settings

router = APIRouter(prefix="/api/admin", tags=["admin"])

@router.post("/login")
async def admin_login(username: str, password: str):
    if username != settings.ADMIN_USERNAME or password != settings.ADMIN_PASSWORD:
        raise HTTPException(status_code=401, detail="Invalid credentials")
    token = create_access_token(data={"sub": username})
    return {"access_token": token, "token_type": "bearer"}

@router.get("/bookings")
async def get_all_bookings(
    date: date = Query(None),
    db: AsyncSession = Depends(get_db),
    admin: str = Depends(get_current_admin)
):
    query = select(Booking)
    if date:
        query = query.where(Booking.booking_date == date)
    result = await db.execute(query)
    return result.scalars().all()

@router.delete("/bookings/{booking_id}")
async def cancel_booking(
    booking_id: int,
    db: AsyncSession = Depends(get_db),
    admin: str = Depends(get_current_admin)
):
    booking = await db.get(Booking, booking_id)
    if not booking:
        raise HTTPException(status_code=404, detail="Booking not found")
    booking.status = "cancelled"
    await db.commit()
    return {"detail": "Booking cancelled"}