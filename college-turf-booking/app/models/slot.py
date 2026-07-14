from sqlalchemy import Column, Integer, SmallInteger, Time, UniqueConstraint
from app.models.base import Base

class Slot(Base):
    __tablename__ = "slots"
    id = Column(Integer, primary_key=True)
    day_of_week = Column(SmallInteger, nullable=False)
    start_time = Column(Time, nullable=False)
    end_time = Column(Time, nullable=False)
    __table_args__ = (
        UniqueConstraint("day_of_week", "start_time", name="uq_day_start"),
    )