from pydantic import BaseModel, EmailStr
from typing import Optional, List
from datetime import datetime

# ── Auth ──
class UserCreate(BaseModel):
    name: str
    email: EmailStr
    password: str

class UserOut(BaseModel):
    id: int
    name: str
    email: str
    created_at: datetime
    class Config:
        from_attributes = True

class Token(BaseModel):
    access_token: str
    token_type: str

# ── Campaign ──
class CampaignCreate(BaseModel):
    name: str
    description: Optional[str] = None
    goal: Optional[str] = None
    audience: Optional[str] = None
    channels: Optional[str] = None
    status: Optional[str] = "draft"
    start_date: Optional[datetime] = None
    end_date: Optional[datetime] = None

class CampaignOut(CampaignCreate):
    id: int
    user_id: int
    created_at: datetime
    class Config:
        from_attributes = True

# ── Post ──
class PostCreate(BaseModel):
    title: Optional[str] = None
    content: str
    channel: str
    status: Optional[str] = "draft"
    scheduled_at: Optional[datetime] = None
    campaign_id: Optional[int] = None

class PostOut(PostCreate):
    id: int
    user_id: int
    created_at: datetime
    class Config:
        from_attributes = True

# ── Analytics ──
class AnalyticsCreate(BaseModel):
    post_id: Optional[int] = None
    channel: str
    reach: int = 0
    impressions: int = 0
    engagement: int = 0
    clicks: int = 0
    conversions: int = 0
    date: Optional[datetime] = None

class AnalyticsOut(AnalyticsCreate):
    id: int
    user_id: int
    class Config:
        from_attributes = True

# ── Messages ──
class IncomingMessage(BaseModel):
    sender: str
    content: str
    channel: str

class ManualReply(BaseModel):
    reply: str

class MessageOut(BaseModel):
    id: int
    sender: str
    content: str
    channel: str
    ai_reply: Optional[str]
    status: str
    escalated: bool
    created_at: datetime
    class Config:
        from_attributes = True

# ── AI Requests ──
class StrategyRequest(BaseModel):
    business_type: str
    goal: str
    audience: str

class ContentRequest(BaseModel):
    channel: str
    topic: str
    tone: Optional[str] = "professional"
    campaign_id: Optional[int] = None

class CalendarRequest(BaseModel):
    business_type: str
    duration_weeks: int = 4
