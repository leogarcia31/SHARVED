from fastapi import FastAPI, APIRouter, HTTPException, Request, Response, Depends
from fastapi.responses import JSONResponse
from dotenv import load_dotenv
from starlette.middleware.cors import CORSMiddleware
from motor.motor_asyncio import AsyncIOMotorClient
import os
import logging
from pathlib import Path
from pydantic import BaseModel, Field, EmailStr
from typing import List, Optional
import uuid
from datetime import datetime, timezone, timedelta
import httpx
import hashlib
import secrets

ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / '.env')

# MongoDB connection
mongo_url = os.environ.get('MONGO_URL', 'mongodb://localhost:27017')
client = AsyncIOMotorClient(mongo_url)
db = client[os.environ.get('DB_NAME', 'test_database')]

# Emergent LLM Key for AI features
EMERGENT_LLM_KEY = os.environ.get('EMERGENT_LLM_KEY', '')

# Create the main app
app = FastAPI(title="Sharved API", version="1.0.0")

# Create a router with the /api prefix
api_router = APIRouter(prefix="/api")

# Configure logging
logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(name)s - %(levelname)s - %(message)s'
)
logger = logging.getLogger(__name__)

# ===================== MODELS =====================

class User(BaseModel):
    user_id: str
    email: str
    name: str
    picture: Optional[str] = None
    bio: Optional[str] = ""
    total_items: int = 0
    total_collection_value: float = 0.0
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

class UserSession(BaseModel):
    user_id: str
    session_token: str
    expires_at: datetime
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

class ItemCondition:
    MINT = "mint"
    EXCELLENT = "excellent"
    GOOD = "good"
    FAIR = "fair"
    POOR = "poor"

class Item(BaseModel):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    user_id: str
    name: str
    category: str
    images: List[str] = []  # base64 images
    description: Optional[str] = ""
    purchase_price: float = 0.0
    current_value: float = 0.0
    rarity_score: int = 0  # 1-10
    condition: str = "good"
    date_added: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))
    price_history: List[dict] = []
    tags: List[str] = []
    is_for_sale: bool = False
    sale_price: Optional[float] = None
    folder_id: Optional[str] = None

class ItemCreate(BaseModel):
    name: str
    category: str
    images: List[str] = []
    description: Optional[str] = ""
    purchase_price: float = 0.0
    current_value: float = 0.0
    rarity_score: int = 0
    condition: str = "good"
    tags: List[str] = []
    folder_id: Optional[str] = None

class ItemUpdate(BaseModel):
    name: Optional[str] = None
    category: Optional[str] = None
    images: Optional[List[str]] = None
    description: Optional[str] = None
    purchase_price: Optional[float] = None
    current_value: Optional[float] = None
    rarity_score: Optional[int] = None
    condition: Optional[str] = None
    tags: Optional[List[str]] = None
    is_for_sale: Optional[bool] = None
    sale_price: Optional[float] = None
    folder_id: Optional[str] = None

class Folder(BaseModel):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    user_id: str
    name: str
    color: str = "#2563EB"
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

class FolderCreate(BaseModel):
    name: str
    color: str = "#2563EB"

class Post(BaseModel):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    user_id: str
    type: str = "image"  # image, video, collection
    content: str = ""
    images: List[str] = []
    item_id: Optional[str] = None  # If sharing a collection item
    likes_count: int = 0
    comments_count: int = 0
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

class PostCreate(BaseModel):
    type: str = "image"
    content: str = ""
    images: List[str] = []
    item_id: Optional[str] = None

class Comment(BaseModel):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    post_id: str
    user_id: str
    content: str
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

class CommentCreate(BaseModel):
    content: str

class Like(BaseModel):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    post_id: str
    user_id: str
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

class MarketplaceListing(BaseModel):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    item_id: str
    user_id: str
    price: float
    status: str = "active"  # active, sold, cancelled
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

# ===================== AUTHENTICATION =====================

async def get_current_user(request: Request) -> User:
    """Get current user from session token"""
    # Try cookie first, then Authorization header
    session_token = request.cookies.get("session_token")
    if not session_token:
        auth_header = request.headers.get("Authorization")
        if auth_header and auth_header.startswith("Bearer "):
            session_token = auth_header.split(" ")[1]
    
    if not session_token:
        raise HTTPException(status_code=401, detail="Not authenticated")
    
    # Find session
    session_doc = await db.user_sessions.find_one(
        {"session_token": session_token},
        {"_id": 0}
    )
    
    if not session_doc:
        raise HTTPException(status_code=401, detail="Invalid session")
    
    # Check expiry
    expires_at = session_doc.get("expires_at")
    if isinstance(expires_at, str):
        expires_at = datetime.fromisoformat(expires_at)
    if expires_at.tzinfo is None:
        expires_at = expires_at.replace(tzinfo=timezone.utc)
    if expires_at < datetime.now(timezone.utc):
        raise HTTPException(status_code=401, detail="Session expired")
    
    # Get user
    user_doc = await db.users.find_one(
        {"user_id": session_doc["user_id"]},
        {"_id": 0}
    )
    
    if not user_doc:
        raise HTTPException(status_code=401, detail="User not found")
    
    return User(**user_doc)

# ===================== AUTH ENDPOINTS =====================

@api_router.post("/auth/session")
async def exchange_session(request: Request, response: Response):
    """Exchange session_id for session data"""
    body = await request.json()
    session_id = body.get("session_id")
    
    if not session_id:
        raise HTTPException(status_code=400, detail="session_id required")
    
    # Call Emergent Auth to get session data
    async with httpx.AsyncClient() as client:
        auth_response = await client.get(
            "https://demobackend.emergentagent.com/auth/v1/env/oauth/session-data",
            headers={"X-Session-ID": session_id}
        )
        
        if auth_response.status_code != 200:
            raise HTTPException(status_code=401, detail="Invalid session_id")
        
        auth_data = auth_response.json()
    
    user_id = f"user_{uuid.uuid4().hex[:12]}"
    session_token = auth_data.get("session_token")
    email = auth_data.get("email")
    name = auth_data.get("name")
    picture = auth_data.get("picture")
    
    # Check if user exists
    existing_user = await db.users.find_one({"email": email}, {"_id": 0})
    
    if existing_user:
        user_id = existing_user["user_id"]
        # Update user info
        await db.users.update_one(
            {"email": email},
            {"$set": {"name": name, "picture": picture}}
        )
    else:
        # Create new user
        new_user = User(
            user_id=user_id,
            email=email,
            name=name,
            picture=picture
        )
        await db.users.insert_one(new_user.model_dump())
    
    # Create session
    expires_at = datetime.now(timezone.utc) + timedelta(days=7)
    session = UserSession(
        user_id=user_id,
        session_token=session_token,
        expires_at=expires_at
    )
    
    # Delete old sessions for this user
    await db.user_sessions.delete_many({"user_id": user_id})
    
    # Insert new session
    await db.user_sessions.insert_one(session.model_dump())
    
    # Set cookie
    response.set_cookie(
        key="session_token",
        value=session_token,
        httponly=True,
        secure=True,
        samesite="none",
        path="/",
        max_age=7 * 24 * 60 * 60
    )
    
    # Get updated user
    user_doc = await db.users.find_one({"user_id": user_id}, {"_id": 0})
    
    return {"user": user_doc, "session_token": session_token}

# ===================== EMAIL AUTH ENDPOINTS =====================

class EmailRegister(BaseModel):
    email: str
    password: str
    name: str

class EmailLogin(BaseModel):
    email: str
    password: str

def hash_password(password: str) -> str:
    """Hash password with salt"""
    salt = "sharved_salt_2024"
    return hashlib.sha256(f"{password}{salt}".encode()).hexdigest()

@api_router.post("/auth/register")
async def register_email(data: EmailRegister, response: Response):
    """Register with email/password"""
    # Check if user exists
    existing_user = await db.users.find_one({"email": data.email}, {"_id": 0})
    if existing_user:
        raise HTTPException(status_code=400, detail="Email déjà utilisé")
    
    # Create user
    user_id = f"user_{uuid.uuid4().hex[:12]}"
    password_hash = hash_password(data.password)
    
    new_user = {
        "user_id": user_id,
        "email": data.email,
        "name": data.name,
        "picture": None,
        "bio": "",
        "total_items": 0,
        "total_collection_value": 0.0,
        "password_hash": password_hash,
        "auth_provider": "email",
        "created_at": datetime.now(timezone.utc)
    }
    
    await db.users.insert_one(new_user)
    
    # Create session
    session_token = secrets.token_urlsafe(32)
    expires_at = datetime.now(timezone.utc) + timedelta(days=7)
    
    session = UserSession(
        user_id=user_id,
        session_token=session_token,
        expires_at=expires_at
    )
    await db.user_sessions.insert_one(session.model_dump())
    
    # Set cookie
    response.set_cookie(
        key="session_token",
        value=session_token,
        httponly=True,
        secure=True,
        samesite="none",
        path="/",
        max_age=7 * 24 * 60 * 60
    )
    
    # Return user without password
    user_doc = await db.users.find_one({"user_id": user_id}, {"_id": 0, "password_hash": 0})
    return {"user": user_doc, "session_token": session_token}

@api_router.post("/auth/login")
async def login_email(data: EmailLogin, response: Response):
    """Login with email/password"""
    # Find user
    user_doc = await db.users.find_one({"email": data.email}, {"_id": 0})
    
    if not user_doc:
        raise HTTPException(status_code=401, detail="Email ou mot de passe incorrect")
    
    # Check password
    password_hash = hash_password(data.password)
    if user_doc.get("password_hash") != password_hash:
        raise HTTPException(status_code=401, detail="Email ou mot de passe incorrect")
    
    user_id = user_doc["user_id"]
    
    # Delete old sessions
    await db.user_sessions.delete_many({"user_id": user_id})
    
    # Create new session
    session_token = secrets.token_urlsafe(32)
    expires_at = datetime.now(timezone.utc) + timedelta(days=7)
    
    session = UserSession(
        user_id=user_id,
        session_token=session_token,
        expires_at=expires_at
    )
    await db.user_sessions.insert_one(session.model_dump())
    
    # Set cookie
    response.set_cookie(
        key="session_token",
        value=session_token,
        httponly=True,
        secure=True,
        samesite="none",
        path="/",
        max_age=7 * 24 * 60 * 60
    )
    
    # Return user without password
    del user_doc["password_hash"]
    return {"user": user_doc, "session_token": session_token}

@api_router.get("/auth/me")
async def get_me(user: User = Depends(get_current_user)):
    """Get current user info"""
    return user.model_dump()

@api_router.post("/auth/logout")
async def logout(request: Request, response: Response):
    """Logout user"""
    session_token = request.cookies.get("session_token")
    if session_token:
        await db.user_sessions.delete_one({"session_token": session_token})
    
    response.delete_cookie(key="session_token", path="/")
    return {"message": "Logged out"}

# ===================== USER ENDPOINTS =====================

@api_router.put("/users/profile")
async def update_profile(
    bio: Optional[str] = None,
    name: Optional[str] = None,
    picture: Optional[str] = None,
    user: User = Depends(get_current_user)
):
    """Update user profile"""
    update_data = {}
    if bio is not None:
        update_data["bio"] = bio
    if name is not None:
        update_data["name"] = name
    if picture is not None:
        update_data["picture"] = picture
    
    if update_data:
        await db.users.update_one(
            {"user_id": user.user_id},
            {"$set": update_data}
        )
    
    user_doc = await db.users.find_one({"user_id": user.user_id}, {"_id": 0})
    return user_doc

@api_router.get("/users/{user_id}")
async def get_user(user_id: str):
    """Get user by ID"""
    user_doc = await db.users.find_one({"user_id": user_id}, {"_id": 0})
    if not user_doc:
        raise HTTPException(status_code=404, detail="User not found")
    return user_doc

# ===================== COLLECTION ENDPOINTS =====================

@api_router.get("/items")
async def get_items(
    folder_id: Optional[str] = None,
    category: Optional[str] = None,
    user: User = Depends(get_current_user)
):
    """Get user's collection items"""
    query = {"user_id": user.user_id}
    if folder_id:
        query["folder_id"] = folder_id
    if category:
        query["category"] = category
    
    items = await db.items.find(query, {"_id": 0}).sort("date_added", -1).to_list(1000)
    return items

@api_router.post("/items")
async def create_item(item_data: ItemCreate, user: User = Depends(get_current_user)):
    """Add item to collection"""
    item = Item(
        user_id=user.user_id,
        **item_data.model_dump()
    )
    
    # Add initial price history
    if item.current_value > 0:
        item.price_history.append({
            "date": datetime.now(timezone.utc).isoformat(),
            "value": item.current_value
        })
    
    await db.items.insert_one(item.model_dump())
    
    # Update user stats
    await update_user_stats(user.user_id)
    
    return item.model_dump()

@api_router.get("/items/{item_id}")
async def get_item(item_id: str, user: User = Depends(get_current_user)):
    """Get single item"""
    item = await db.items.find_one(
        {"id": item_id, "user_id": user.user_id},
        {"_id": 0}
    )
    if not item:
        raise HTTPException(status_code=404, detail="Item not found")
    return item

@api_router.put("/items/{item_id}")
async def update_item(
    item_id: str,
    item_data: ItemUpdate,
    user: User = Depends(get_current_user)
):
    """Update item"""
    item = await db.items.find_one(
        {"id": item_id, "user_id": user.user_id},
        {"_id": 0}
    )
    if not item:
        raise HTTPException(status_code=404, detail="Item not found")
    
    update_data = {k: v for k, v in item_data.model_dump().items() if v is not None}
    
    # Track price changes
    if "current_value" in update_data and update_data["current_value"] != item.get("current_value"):
        price_history = item.get("price_history", [])
        price_history.append({
            "date": datetime.now(timezone.utc).isoformat(),
            "value": update_data["current_value"]
        })
        update_data["price_history"] = price_history
    
    if update_data:
        await db.items.update_one(
            {"id": item_id},
            {"$set": update_data}
        )
    
    # Update user stats
    await update_user_stats(user.user_id)
    
    updated_item = await db.items.find_one({"id": item_id}, {"_id": 0})
    return updated_item

@api_router.delete("/items/{item_id}")
async def delete_item(item_id: str, user: User = Depends(get_current_user)):
    """Delete item"""
    result = await db.items.delete_one({"id": item_id, "user_id": user.user_id})
    if result.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Item not found")
    
    # Update user stats
    await update_user_stats(user.user_id)
    
    return {"message": "Item deleted"}

async def update_user_stats(user_id: str):
    """Update user's total items and collection value"""
    pipeline = [
        {"$match": {"user_id": user_id}},
        {"$group": {
            "_id": None,
            "total_items": {"$sum": 1},
            "total_value": {"$sum": "$current_value"}
        }}
    ]
    
    result = await db.items.aggregate(pipeline).to_list(1)
    
    if result:
        await db.users.update_one(
            {"user_id": user_id},
            {"$set": {
                "total_items": result[0]["total_items"],
                "total_collection_value": result[0]["total_value"]
            }}
        )
    else:
        await db.users.update_one(
            {"user_id": user_id},
            {"$set": {"total_items": 0, "total_collection_value": 0.0}}
        )

# ===================== FOLDERS ENDPOINTS =====================

@api_router.get("/folders")
async def get_folders(user: User = Depends(get_current_user)):
    """Get user's folders"""
    folders = await db.folders.find(
        {"user_id": user.user_id},
        {"_id": 0}
    ).sort("created_at", -1).to_list(100)
    return folders

@api_router.post("/folders")
async def create_folder(folder_data: FolderCreate, user: User = Depends(get_current_user)):
    """Create a folder"""
    folder = Folder(
        user_id=user.user_id,
        **folder_data.model_dump()
    )
    await db.folders.insert_one(folder.model_dump())
    return folder.model_dump()

@api_router.delete("/folders/{folder_id}")
async def delete_folder(folder_id: str, user: User = Depends(get_current_user)):
    """Delete a folder"""
    result = await db.folders.delete_one({"id": folder_id, "user_id": user.user_id})
    if result.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Folder not found")
    
    # Remove folder_id from items
    await db.items.update_many(
        {"folder_id": folder_id},
        {"$set": {"folder_id": None}}
    )
    
    return {"message": "Folder deleted"}

# ===================== FEED/POSTS ENDPOINTS =====================

@api_router.get("/posts")
async def get_posts(skip: int = 0, limit: int = 20):
    """Get feed posts"""
    posts = await db.posts.find({}, {"_id": 0}).sort("created_at", -1).skip(skip).limit(limit).to_list(limit)
    
    # Enrich with user data
    enriched_posts = []
    for post in posts:
        user_doc = await db.users.find_one({"user_id": post["user_id"]}, {"_id": 0})
        post["user"] = user_doc
        
        # Get item if shared
        if post.get("item_id"):
            item = await db.items.find_one({"id": post["item_id"]}, {"_id": 0})
            post["item"] = item
        
        enriched_posts.append(post)
    
    return enriched_posts

@api_router.post("/posts")
async def create_post(post_data: PostCreate, user: User = Depends(get_current_user)):
    """Create a post"""
    post = Post(
        user_id=user.user_id,
        **post_data.model_dump()
    )
    await db.posts.insert_one(post.model_dump())
    
    post_dict = post.model_dump()
    post_dict["user"] = user.model_dump()
    
    return post_dict

@api_router.get("/posts/{post_id}")
async def get_post(post_id: str):
    """Get single post"""
    post = await db.posts.find_one({"id": post_id}, {"_id": 0})
    if not post:
        raise HTTPException(status_code=404, detail="Post not found")
    
    user_doc = await db.users.find_one({"user_id": post["user_id"]}, {"_id": 0})
    post["user"] = user_doc
    
    if post.get("item_id"):
        item = await db.items.find_one({"id": post["item_id"]}, {"_id": 0})
        post["item"] = item
    
    return post

@api_router.delete("/posts/{post_id}")
async def delete_post(post_id: str, user: User = Depends(get_current_user)):
    """Delete a post"""
    result = await db.posts.delete_one({"id": post_id, "user_id": user.user_id})
    if result.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Post not found")
    
    # Delete related comments and likes
    await db.comments.delete_many({"post_id": post_id})
    await db.likes.delete_many({"post_id": post_id})
    
    return {"message": "Post deleted"}

# ===================== LIKES ENDPOINTS =====================

@api_router.post("/posts/{post_id}/like")
async def like_post(post_id: str, user: User = Depends(get_current_user)):
    """Like a post"""
    # Check if already liked
    existing = await db.likes.find_one({"post_id": post_id, "user_id": user.user_id})
    if existing:
        # Unlike
        await db.likes.delete_one({"post_id": post_id, "user_id": user.user_id})
        await db.posts.update_one({"id": post_id}, {"$inc": {"likes_count": -1}})
        return {"liked": False}
    
    # Like
    like = Like(post_id=post_id, user_id=user.user_id)
    await db.likes.insert_one(like.model_dump())
    await db.posts.update_one({"id": post_id}, {"$inc": {"likes_count": 1}})
    
    return {"liked": True}

@api_router.get("/posts/{post_id}/liked")
async def check_liked(post_id: str, user: User = Depends(get_current_user)):
    """Check if user liked a post"""
    existing = await db.likes.find_one({"post_id": post_id, "user_id": user.user_id})
    return {"liked": existing is not None}

# ===================== COMMENTS ENDPOINTS =====================

@api_router.get("/posts/{post_id}/comments")
async def get_comments(post_id: str):
    """Get post comments"""
    comments = await db.comments.find(
        {"post_id": post_id},
        {"_id": 0}
    ).sort("created_at", -1).to_list(100)
    
    # Enrich with user data
    enriched = []
    for comment in comments:
        user_doc = await db.users.find_one({"user_id": comment["user_id"]}, {"_id": 0})
        comment["user"] = user_doc
        enriched.append(comment)
    
    return enriched

@api_router.post("/posts/{post_id}/comments")
async def create_comment(
    post_id: str,
    comment_data: CommentCreate,
    user: User = Depends(get_current_user)
):
    """Add comment to post"""
    comment = Comment(
        post_id=post_id,
        user_id=user.user_id,
        content=comment_data.content
    )
    await db.comments.insert_one(comment.model_dump())
    await db.posts.update_one({"id": post_id}, {"$inc": {"comments_count": 1}})
    
    comment_dict = comment.model_dump()
    comment_dict["user"] = user.model_dump()
    
    return comment_dict

# ===================== MARKETPLACE ENDPOINTS =====================

@api_router.get("/marketplace")
async def get_marketplace_listings(
    category: Optional[str] = None,
    skip: int = 0,
    limit: int = 20
):
    """Get marketplace listings"""
    query = {"is_for_sale": True, "sale_price": {"$gt": 0}}
    if category:
        query["category"] = category
    
    items = await db.items.find(query, {"_id": 0}).sort("date_added", -1).skip(skip).limit(limit).to_list(limit)
    
    # Enrich with seller data
    enriched = []
    for item in items:
        user_doc = await db.users.find_one({"user_id": item["user_id"]}, {"_id": 0})
        item["seller"] = user_doc
        enriched.append(item)
    
    return enriched

@api_router.put("/items/{item_id}/sell")
async def list_item_for_sale(
    item_id: str,
    price: float,
    user: User = Depends(get_current_user)
):
    """List item for sale"""
    item = await db.items.find_one({"id": item_id, "user_id": user.user_id}, {"_id": 0})
    if not item:
        raise HTTPException(status_code=404, detail="Item not found")
    
    await db.items.update_one(
        {"id": item_id},
        {"$set": {"is_for_sale": True, "sale_price": price}}
    )
    
    return {"message": "Item listed for sale", "price": price}

@api_router.put("/items/{item_id}/unsell")
async def remove_item_from_sale(item_id: str, user: User = Depends(get_current_user)):
    """Remove item from sale"""
    item = await db.items.find_one({"id": item_id, "user_id": user.user_id}, {"_id": 0})
    if not item:
        raise HTTPException(status_code=404, detail="Item not found")
    
    await db.items.update_one(
        {"id": item_id},
        {"$set": {"is_for_sale": False, "sale_price": None}}
    )
    
    return {"message": "Item removed from sale"}

# ===================== CATEGORIES =====================

CATEGORIES = [
    {"id": "cards", "name": "Cartes", "icon": "card-outline"},
    {"id": "comics", "name": "Comics", "icon": "book-outline"},
    {"id": "toys", "name": "Jouets", "icon": "game-controller-outline"},
    {"id": "coins", "name": "Pièces", "icon": "cash-outline"},
    {"id": "stamps", "name": "Timbres", "icon": "mail-outline"},
    {"id": "art", "name": "Art", "icon": "color-palette-outline"},
    {"id": "sports", "name": "Sports", "icon": "football-outline"},
    {"id": "vintage", "name": "Vintage", "icon": "time-outline"},
    {"id": "other", "name": "Autre", "icon": "ellipsis-horizontal-outline"},
]

@api_router.get("/categories")
async def get_categories():
    """Get available categories"""
    return CATEGORIES

# ===================== STATS =====================

@api_router.get("/stats")
async def get_user_stats(user: User = Depends(get_current_user)):
    """Get user stats"""
    # Get items by category
    category_pipeline = [
        {"$match": {"user_id": user.user_id}},
        {"$group": {
            "_id": "$category",
            "count": {"$sum": 1},
            "value": {"$sum": "$current_value"}
        }}
    ]
    
    categories = await db.items.aggregate(category_pipeline).to_list(100)
    
    # Get top items by value
    top_items = await db.items.find(
        {"user_id": user.user_id},
        {"_id": 0}
    ).sort("current_value", -1).limit(5).to_list(5)
    
    # Get ROI calculation
    roi_pipeline = [
        {"$match": {"user_id": user.user_id}},
        {"$group": {
            "_id": None,
            "total_purchase": {"$sum": "$purchase_price"},
            "total_current": {"$sum": "$current_value"}
        }}
    ]
    
    roi_result = await db.items.aggregate(roi_pipeline).to_list(1)
    
    roi = 0
    if roi_result and roi_result[0]["total_purchase"] > 0:
        roi = ((roi_result[0]["total_current"] - roi_result[0]["total_purchase"]) / roi_result[0]["total_purchase"]) * 100
    
    return {
        "total_items": user.total_items,
        "total_value": user.total_collection_value,
        "roi_percentage": round(roi, 2),
        "categories": categories,
        "top_items": top_items
    }

# ===================== HEALTH CHECK =====================

@api_router.get("/")
async def root():
    return {"message": "Sharved API", "version": "1.0.0"}

@api_router.get("/health")
async def health_check():
    return {"status": "healthy"}

# Include the router in the main app
app.include_router(api_router)

app.add_middleware(
    CORSMiddleware,
    allow_credentials=True,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.on_event("shutdown")
async def shutdown_db_client():
    client.close()
