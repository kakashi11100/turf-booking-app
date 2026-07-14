from fastapi import FastAPI
from app.api.public import router as public_router
from app.api.admin import router as admin_router

app = FastAPI(title="College Turf Booking")
app.include_router(public_router)
app.include_router(admin_router)

@app.get("/")
def root():
    return {"message": "College Turf Booking API"}