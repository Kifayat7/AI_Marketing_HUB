from fastapi import FastAPI, Depends, HTTPException, status
from fastapi.middleware.cors import CORSMiddleware
from fastapi.security import OAuth2PasswordRequestForm
from sqlalchemy.orm import Session
from datetime import timedelta
import uvicorn

from database import get_db, engine
import models, schemas, auth
from ai_engine import AIEngine
from scheduler import scheduler, start_scheduler

models.Base.metadata.create_all(bind=engine)

app = FastAPI(title="AI Marketing Hub", version="1.0.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

ai_engine = AIEngine()

@app.on_event("startup")
async def startup_event():
    start_scheduler()

@app.on_event("shutdown")
async def shutdown_event():
    scheduler.shutdown()

# ──────────────────────────── AUTH ────────────────────────────

@app.post("/auth/register", response_model=schemas.UserOut)
def register(user: schemas.UserCreate, db: Session = Depends(get_db)):
    if db.query(models.User).filter(models.User.email == user.email).first():
        raise HTTPException(status_code=400, detail="Email already registered")
    hashed = auth.get_password_hash(user.password)
    db_user = models.User(email=user.email, name=user.name, hashed_password=hashed)
    db.add(db_user)
    db.commit()
    db.refresh(db_user)
    return db_user

@app.post("/auth/login", response_model=schemas.Token)
def login(form_data: OAuth2PasswordRequestForm = Depends(), db: Session = Depends(get_db)):
    user = db.query(models.User).filter(models.User.email == form_data.username).first()
    if not user or not auth.verify_password(form_data.password, user.hashed_password):
        raise HTTPException(status_code=401, detail="Invalid credentials")
    token = auth.create_access_token({"sub": user.email}, timedelta(hours=24))
    return {"access_token": token, "token_type": "bearer"}

@app.get("/auth/me", response_model=schemas.UserOut)
def me(current_user: models.User = Depends(auth.get_current_user)):
    return current_user

# ──────────────────────────── CAMPAIGNS ────────────────────────────

@app.get("/campaigns", response_model=list[schemas.CampaignOut])
def list_campaigns(db: Session = Depends(get_db), current_user: models.User = Depends(auth.get_current_user)):
    return db.query(models.Campaign).filter(models.Campaign.user_id == current_user.id).all()

@app.post("/campaigns", response_model=schemas.CampaignOut)
def create_campaign(campaign: schemas.CampaignCreate, db: Session = Depends(get_db),
                    current_user: models.User = Depends(auth.get_current_user)):
    db_campaign = models.Campaign(**campaign.dict(), user_id=current_user.id)
    db.add(db_campaign)
    db.commit()
    db.refresh(db_campaign)
    return db_campaign

@app.get("/campaigns/{campaign_id}", response_model=schemas.CampaignOut)
def get_campaign(campaign_id: int, db: Session = Depends(get_db),
                 current_user: models.User = Depends(auth.get_current_user)):
    campaign = db.query(models.Campaign).filter(
        models.Campaign.id == campaign_id, models.Campaign.user_id == current_user.id).first()
    if not campaign:
        raise HTTPException(status_code=404, detail="Campaign not found")
    return campaign

@app.put("/campaigns/{campaign_id}", response_model=schemas.CampaignOut)
def update_campaign(campaign_id: int, campaign: schemas.CampaignCreate, db: Session = Depends(get_db),
                    current_user: models.User = Depends(auth.get_current_user)):
    db_campaign = db.query(models.Campaign).filter(
        models.Campaign.id == campaign_id, models.Campaign.user_id == current_user.id).first()
    if not db_campaign:
        raise HTTPException(status_code=404, detail="Campaign not found")
    for key, value in campaign.dict().items():
        setattr(db_campaign, key, value)
    db.commit()
    db.refresh(db_campaign)
    return db_campaign

@app.delete("/campaigns/{campaign_id}")
def delete_campaign(campaign_id: int, db: Session = Depends(get_db),
                    current_user: models.User = Depends(auth.get_current_user)):
    campaign = db.query(models.Campaign).filter(
        models.Campaign.id == campaign_id, models.Campaign.user_id == current_user.id).first()
    if not campaign:
        raise HTTPException(status_code=404, detail="Campaign not found")
    db.delete(campaign)
    db.commit()
    return {"message": "Deleted"}

# ──────────────────────────── AI STRATEGY ────────────────────────────

@app.post("/ai/strategy")
def generate_strategy(request: schemas.StrategyRequest,
                       current_user: models.User = Depends(auth.get_current_user)):
    return ai_engine.generate_campaign_strategy(request.business_type, request.goal, request.audience)

@app.post("/ai/content")
def generate_content(request: schemas.ContentRequest,
                      current_user: models.User = Depends(auth.get_current_user)):
    return ai_engine.generate_content(request.channel, request.topic, request.tone, request.campaign_id)

@app.post("/ai/calendar")
def generate_calendar(request: schemas.CalendarRequest,
                       current_user: models.User = Depends(auth.get_current_user)):
    return ai_engine.generate_marketing_calendar(request.business_type, request.duration_weeks)

# ──────────────────────────── CONTENT POSTS ────────────────────────────

@app.get("/posts", response_model=list[schemas.PostOut])
def list_posts(db: Session = Depends(get_db), current_user: models.User = Depends(auth.get_current_user)):
    return db.query(models.Post).filter(models.Post.user_id == current_user.id).all()

@app.post("/posts", response_model=schemas.PostOut)
def create_post(post: schemas.PostCreate, db: Session = Depends(get_db),
                current_user: models.User = Depends(auth.get_current_user)):
    db_post = models.Post(**post.dict(), user_id=current_user.id)
    db.add(db_post)
    db.commit()
    db.refresh(db_post)
    return db_post

@app.put("/posts/{post_id}/publish")
def publish_post(post_id: int, db: Session = Depends(get_db),
                 current_user: models.User = Depends(auth.get_current_user)):
    post = db.query(models.Post).filter(models.Post.id == post_id, models.Post.user_id == current_user.id).first()
    if not post:
        raise HTTPException(status_code=404, detail="Post not found")
    post.status = "published"
    db.commit()
    return {"message": "Post published", "post_id": post_id}

# ──────────────────────────── ANALYTICS ────────────────────────────

@app.get("/analytics/overview")
def analytics_overview(db: Session = Depends(get_db), current_user: models.User = Depends(auth.get_current_user)):
    posts = db.query(models.Post).filter(models.Post.user_id == current_user.id).all()
    analytics = db.query(models.Analytics).filter(models.Analytics.user_id == current_user.id).all()
    total_reach = sum(a.reach for a in analytics)
    total_engagement = sum(a.engagement for a in analytics)
    return {
        "total_posts": len(posts),
        "published_posts": len([p for p in posts if p.status == "published"]),
        "total_reach": total_reach,
        "total_engagement": total_engagement,
        "engagement_rate": round((total_engagement / total_reach * 100), 2) if total_reach > 0 else 0,
        "top_channel": ai_engine.get_top_channel(analytics),
        "recommendations": ai_engine.generate_recommendations(analytics)
    }

@app.get("/analytics/posts")
def analytics_posts(db: Session = Depends(get_db), current_user: models.User = Depends(auth.get_current_user)):
    analytics = db.query(models.Analytics).filter(models.Analytics.user_id == current_user.id).all()
    return analytics

@app.post("/analytics", response_model=schemas.AnalyticsOut)
def add_analytics(data: schemas.AnalyticsCreate, db: Session = Depends(get_db),
                  current_user: models.User = Depends(auth.get_current_user)):
    db_analytics = models.Analytics(**data.dict(), user_id=current_user.id)
    db.add(db_analytics)
    db.commit()
    db.refresh(db_analytics)
    return db_analytics

# ──────────────────────────── MESSAGES ────────────────────────────

@app.get("/messages", response_model=list[schemas.MessageOut])
def list_messages(db: Session = Depends(get_db), current_user: models.User = Depends(auth.get_current_user)):
    return db.query(models.Message).filter(models.Message.user_id == current_user.id).order_by(
        models.Message.created_at.desc()).all()

@app.post("/messages/incoming")
def handle_incoming_message(message: schemas.IncomingMessage, db: Session = Depends(get_db),
                              current_user: models.User = Depends(auth.get_current_user)):
    db_message = models.Message(
        sender=message.sender, content=message.content,
        channel=message.channel, user_id=current_user.id, status="received"
    )
    db.add(db_message)
    db.commit()
    db.refresh(db_message)
    reply, escalate = ai_engine.handle_message(message.content)
    db_message.ai_reply = reply
    db_message.escalated = escalate
    db_message.status = "escalated" if escalate else "replied"
    db.commit()
    return {"message_id": db_message.id, "ai_reply": reply, "escalated": escalate}

@app.put("/messages/{message_id}/reply")
def manual_reply(message_id: int, reply: schemas.ManualReply, db: Session = Depends(get_db),
                 current_user: models.User = Depends(auth.get_current_user)):
    message = db.query(models.Message).filter(
        models.Message.id == message_id, models.Message.user_id == current_user.id).first()
    if not message:
        raise HTTPException(status_code=404, detail="Message not found")
    message.ai_reply = reply.reply
    message.status = "replied"
    message.escalated = False
    db.commit()
    return {"message": "Reply sent"}

if __name__ == "__main__":
    uvicorn.run("main:app", host="0.0.0.0", port=8000, reload=True)
