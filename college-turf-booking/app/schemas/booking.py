from pydantic import BaseModel, field_validator
from datetime import date, time
import re

class BookingCreate(BaseModel):
    name: str
    college_id: str
    phone: str
    booking_date: date
    start_time: time
    end_time: time

    @field_validator("college_id")
    def validate_college_id(cls, v):
        if not re.match(r"^\d{4}[A-Z]{3}\d{3}$", v):
            raise ValueError("College ID must be like 2022BIT001")
        return v

    @field_validator("phone")
    def validate_phone(cls, v):
        if not re.match(r"^\d{10}$", v):
            raise ValueError("Phone must be 10 digits")
        return v

class BookingResponse(BaseModel):
    id: int
    name: str
    college_id: str
    phone: str
    booking_date: date
    start_time: time
    end_time: time
    status: str

    class Config:
        from_attributes = True