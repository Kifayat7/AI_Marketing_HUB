from apscheduler.schedulers.background import BackgroundScheduler
from apscheduler.triggers.interval import IntervalTrigger
from datetime import datetime
from database import SessionLocal
import models

scheduler = BackgroundScheduler()

def publish_scheduled_posts():
    """Check and publish posts that are due."""
    db = SessionLocal()
    try:
        now = datetime.utcnow()
        due_posts = db.query(models.Post).filter(
            models.Post.status == "scheduled",
            models.Post.scheduled_at <= now
        ).all()

        for post in due_posts:
            post.status = "published"
            post.published_at = now
            print(f"[Scheduler] Published post {post.id} on {post.channel}")

        if due_posts:
            db.commit()
            print(f"[Scheduler] Published {len(due_posts)} scheduled post(s)")
    except Exception as e:
        print(f"[Scheduler] Error: {e}")
        db.rollback()
    finally:
        db.close()

def cleanup_old_messages():
    """Archive messages older than 90 days."""
    from datetime import timedelta
    db = SessionLocal()
    try:
        cutoff = datetime.utcnow() - timedelta(days=90)
        old_messages = db.query(models.Message).filter(
            models.Message.created_at < cutoff,
            models.Message.status == "replied"
        ).all()
        for msg in old_messages:
            msg.status = "archived"
        if old_messages:
            db.commit()
            print(f"[Scheduler] Archived {len(old_messages)} old message(s)")
    except Exception as e:
        print(f"[Scheduler] Cleanup error: {e}")
    finally:
        db.close()

def start_scheduler():
    scheduler.add_job(
        publish_scheduled_posts,
        trigger=IntervalTrigger(minutes=1),
        id="publish_posts",
        replace_existing=True
    )
    scheduler.add_job(
        cleanup_old_messages,
        trigger=IntervalTrigger(hours=24),
        id="cleanup_messages",
        replace_existing=True
    )
    scheduler.start()
    print("[Scheduler] Started - checking for scheduled posts every minute")
