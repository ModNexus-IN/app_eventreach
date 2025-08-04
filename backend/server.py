from fastapi import FastAPI, HTTPException, Depends, UploadFile, File
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
from pydantic import BaseModel, EmailStr
from typing import Optional, List
from datetime import datetime
import os
import uuid
import shutil
from motor.motor_asyncio import AsyncIOMotorClient, AsyncIOMotorDatabase

app = FastAPI(title="Business Networking App")

# CORS middleware
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Database setup
MONGO_URL = os.getenv("MONGO_URL", "mongodb://localhost:27017")
DB_NAME = os.getenv("DB_NAME", "business_network")

client = AsyncIOMotorClient(MONGO_URL)
database = client[DB_NAME]

# Create uploads directory
os.makedirs("uploads", exist_ok=True)
app.mount("/uploads", StaticFiles(directory="uploads"), name="uploads")

async def get_database() -> AsyncIOMotorDatabase:
    return database

# Pydantic models
class BusinessProfile(BaseModel):
    id: str = None
    company_name: str
    description: str
    services: List[str]
    contact_person: str
    email: EmailStr
    phone: str
    address: str
    website: Optional[str] = None
    created_at: datetime = None
    updated_at: datetime = None

class BuyerProfile(BaseModel):
    id: str = None
    name: str
    email: EmailStr
    phone: str
    company: str
    title: str
    interests: List[str]
    notes: Optional[str] = None
    business_card_image: Optional[str] = None
    created_at: datetime = None
    updated_at: datetime = None

class IntroMessage(BaseModel):
    id: str = None
    buyer_id: str
    business_id: str
    subject: str
    message_content: str
    status: str = "draft"  # draft, sent, delivered
    send_via: List[str] = []  # ["email", "whatsapp"]
    created_at: datetime = None
    sent_at: Optional[datetime] = None

# Business Profile endpoints
@app.post("/api/business-profile", response_model=BusinessProfile)
async def create_business_profile(profile: BusinessProfile, db: AsyncIOMotorDatabase = Depends(get_database)):
    profile.id = str(uuid.uuid4())
    profile.created_at = datetime.utcnow()
    profile.updated_at = datetime.utcnow()
    
    result = await db.business_profiles.insert_one(profile.dict())
    if result.inserted_id:
        return profile
    raise HTTPException(status_code=400, detail="Failed to create profile")

@app.get("/api/business-profile", response_model=BusinessProfile)
async def get_business_profile(db: AsyncIOMotorDatabase = Depends(get_database)):
    profile = await db.business_profiles.find_one()
    if profile:
        return BusinessProfile(**profile)
    raise HTTPException(status_code=404, detail="Business profile not found")

@app.put("/api/business-profile/{profile_id}", response_model=BusinessProfile)
async def update_business_profile(profile_id: str, profile: BusinessProfile, db: AsyncIOMotorDatabase = Depends(get_database)):
    profile.updated_at = datetime.utcnow()
    profile_dict = profile.dict()
    profile_dict.pop("id", None)  # Remove id from update
    
    result = await db.business_profiles.update_one(
        {"id": profile_id}, 
        {"$set": profile_dict}
    )
    
    if result.modified_count > 0:
        profile.id = profile_id
        return profile
    raise HTTPException(status_code=404, detail="Profile not found")

# Buyer Profile endpoints
@app.post("/api/buyers", response_model=BuyerProfile)
async def create_buyer_profile(buyer: BuyerProfile, db: AsyncIOMotorDatabase = Depends(get_database)):
    buyer.id = str(uuid.uuid4())
    buyer.created_at = datetime.utcnow()
    buyer.updated_at = datetime.utcnow()
    
    result = await db.buyer_profiles.insert_one(buyer.dict())
    if result.inserted_id:
        return buyer
    raise HTTPException(status_code=400, detail="Failed to create buyer profile")

@app.get("/api/buyers", response_model=List[BuyerProfile])
async def get_buyers(db: AsyncIOMotorDatabase = Depends(get_database)):
    buyers = []
    cursor = db.buyer_profiles.find()
    async for buyer in cursor:
        buyers.append(BuyerProfile(**buyer))
    return buyers

@app.get("/api/buyers/{buyer_id}", response_model=BuyerProfile)
async def get_buyer(buyer_id: str, db: AsyncIOMotorDatabase = Depends(get_database)):
    buyer = await db.buyer_profiles.find_one({"id": buyer_id})
    if buyer:
        return BuyerProfile(**buyer)
    raise HTTPException(status_code=404, detail="Buyer not found")

@app.put("/api/buyers/{buyer_id}", response_model=BuyerProfile)
async def update_buyer_profile(buyer_id: str, buyer: BuyerProfile, db: AsyncIOMotorDatabase = Depends(get_database)):
    buyer.updated_at = datetime.utcnow()
    buyer_dict = buyer.dict()
    buyer_dict.pop("id", None)
    
    result = await db.buyer_profiles.update_one(
        {"id": buyer_id}, 
        {"$set": buyer_dict}
    )
    
    if result.modified_count > 0:
        buyer.id = buyer_id
        return buyer
    raise HTTPException(status_code=404, detail="Buyer not found")

@app.delete("/api/buyers/{buyer_id}")
async def delete_buyer(buyer_id: str, db: AsyncIOMotorDatabase = Depends(get_database)):
    result = await db.buyer_profiles.delete_one({"id": buyer_id})
    if result.deleted_count > 0:
        return {"message": "Buyer deleted successfully"}
    raise HTTPException(status_code=404, detail="Buyer not found")

# Business card upload endpoint
@app.post("/api/buyers/{buyer_id}/business-card")
async def upload_business_card(buyer_id: str, file: UploadFile = File(...), db: AsyncIOMotorDatabase = Depends(get_database)):
    if not file.content_type.startswith("image/"):
        raise HTTPException(status_code=400, detail="File must be an image")
    
    # Save file
    file_extension = file.filename.split(".")[-1]
    filename = f"{buyer_id}_business_card.{file_extension}"
    file_path = f"uploads/{filename}"
    
    with open(file_path, "wb") as buffer:
        shutil.copyfileobj(file.file, buffer)
    
    # Update buyer profile
    await db.buyer_profiles.update_one(
        {"id": buyer_id},
        {"$set": {"business_card_image": filename, "updated_at": datetime.utcnow()}}
    )
    
    return {"filename": filename, "message": "Business card uploaded successfully"}

# Introduction Message endpoints
@app.post("/api/messages", response_model=IntroMessage)
async def create_intro_message(message: IntroMessage, db: AsyncIOMotorDatabase = Depends(get_database)):
    message.id = str(uuid.uuid4())
    message.created_at = datetime.utcnow()
    
    result = await db.intro_messages.insert_one(message.dict())
    if result.inserted_id:
        return message
    raise HTTPException(status_code=400, detail="Failed to create message")

@app.get("/api/messages", response_model=List[IntroMessage])
async def get_intro_messages(db: AsyncIOMotorDatabase = Depends(get_database)):
    messages = []
    cursor = db.intro_messages.find().sort("created_at", -1)
    async for message in cursor:
        messages.append(IntroMessage(**message))
    return messages

@app.get("/api/messages/{message_id}", response_model=IntroMessage)
async def get_intro_message(message_id: str, db: AsyncIOMotorDatabase = Depends(get_database)):
    message = await db.intro_messages.find_one({"id": message_id})
    if message:
        return IntroMessage(**message)
    raise HTTPException(status_code=404, detail="Message not found")

@app.put("/api/messages/{message_id}", response_model=IntroMessage)
async def update_intro_message(message_id: str, message: IntroMessage, db: AsyncIOMotorDatabase = Depends(get_database)):
    message_dict = message.dict()
    message_dict.pop("id", None)
    
    result = await db.intro_messages.update_one(
        {"id": message_id}, 
        {"$set": message_dict}
    )
    
    if result.modified_count > 0:
        message.id = message_id
        return message
    raise HTTPException(status_code=404, detail="Message not found")

# Send message endpoint (placeholder for future integration)
@app.post("/api/messages/{message_id}/send")
async def send_message(message_id: str, db: AsyncIOMotorDatabase = Depends(get_database)):
    message = await db.intro_messages.find_one({"id": message_id})
    if not message:
        raise HTTPException(status_code=404, detail="Message not found")
    
    # Update status to sent (actual sending will be integrated later)
    await db.intro_messages.update_one(
        {"id": message_id},
        {"$set": {"status": "sent", "sent_at": datetime.utcnow()}}
    )
    
    return {"message": "Message marked as sent (integration pending)"}

@app.get("/")
async def root():
    return {"message": "Business Networking App API"}

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8001)