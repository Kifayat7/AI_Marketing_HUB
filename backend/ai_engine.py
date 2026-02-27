import os
import random
from datetime import datetime, timedelta
from typing import Optional
import urllib.request
import urllib.error
import json

GEMINI_API_KEY = os.getenv("GEMINI_API_KEY", "")
GEMINI_URL = "https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent"

# Fallback templates when API key not set
CONTENT_TEMPLATES = {
    "instagram": [
        "✨ {topic} - Because your business deserves the best! 🚀 Drop a ❤️ if you agree. #Marketing #SmallBusiness",
        "🔥 Exciting news about {topic}! Swipe to learn more. Follow for daily tips! #Growth #Business",
    ],
    "facebook": [
        "We're thrilled to share our latest update on {topic}. As a valued member of our community, we want you to know...",
        "Big news! We've been working hard on {topic} and we're excited to share the results with you.",
    ],
    "twitter": [
        "Just launched: {topic} 🚀 Here's what you need to know (thread):",
        "Hot take on {topic}: the game is changing and here's why →",
    ],
    "email": [
        "Subject: Exciting Update: {topic}\n\nDear Customer,\n\nWe are thrilled to announce {topic}...",
        "Subject: You won't want to miss this - {topic}\n\nHi there,\n\nWe have something special to share about {topic}...",
    ],
    "sms": [
        "Hi! Special offer on {topic}. Reply STOP to opt out.",
        "{topic} - Limited time offer! Click here to learn more. Reply STOP to unsubscribe.",
    ],
}

FAQ_RESPONSES = {
    "price":    "Our pricing starts from $29/month with a free trial available. Visit our website for full pricing details.",
    "hours":    "We're open Monday-Friday 9am-6pm. Feel free to reach out anytime via email!",
    "refund":   "We offer a 30-day money-back guarantee. Contact our support team to initiate a refund.",
    "shipping": "We ship within 2-5 business days. Free shipping on orders over $50!",
    "contact":  "You can reach us at support@yourbusiness.com or call 1-800-EXAMPLE.",
    "discount": "Use code WELCOME10 for 10% off your first order!",
}

ESCALATION_KEYWORDS = [
    "angry", "lawsuit", "legal", "terrible", "worst", "fraud", "scam",
    "refund immediately", "cancel everything", "hate", "disgusting",
]


def _call_gemini(prompt: str) -> str:
    """Call Google Gemini API (free, no card needed)."""
    if not GEMINI_API_KEY:
        return None
    try:
        payload = json.dumps({
            "contents": [{"parts": [{"text": prompt}]}],
            "generationConfig": {"temperature": 0.7, "maxOutputTokens": 1024}
        }).encode("utf-8")

        req = urllib.request.Request(
            f"{GEMINI_URL}?key={GEMINI_API_KEY}",
            data=payload,
            headers={"Content-Type": "application/json"},
            method="POST"
        )
        with urllib.request.urlopen(req, timeout=15) as resp:
            data = json.loads(resp.read().decode())
            return data["candidates"][0]["content"]["parts"][0]["text"]
    except Exception as e:
        print(f"[Gemini] Error: {e}")
        return None


class AIEngine:

    def generate_campaign_strategy(self, business_type: str, goal: str, audience: str) -> dict:
        prompt = f"""You are an expert marketing strategist. Create a campaign strategy for:
Business Type: {business_type}
Goal: {goal}
Target Audience: {audience}

Reply ONLY with a valid JSON object with these keys:
{{
  "campaign_theme": "...",
  "key_message": "...",
  "recommended_channels": ["channel1", "channel2"],
  "content_pillars": ["pillar1", "pillar2", "pillar3"],
  "posting_frequency": {{"instagram": "5x/week", "email": "1x/week"}},
  "kpis": ["kpi1", "kpi2"],
  "quick_wins": ["action1", "action2", "action3"]
}}"""

        ai_response = _call_gemini(prompt)
        if ai_response:
            try:
                import re
                match = re.search(r'\{.*\}', ai_response, re.DOTALL)
                if match:
                    return json.loads(match.group())
            except Exception:
                pass

        # Fallback
        return {
            "campaign_theme": f"Grow Your {business_type.title()} with Strategic Marketing",
            "key_message": f"Helping {audience} achieve {goal} through value-driven content",
            "recommended_channels": ["instagram", "email", "facebook"],
            "content_pillars": [
                "Educational tips & how-tos",
                "Behind-the-scenes & brand story",
                "Customer testimonials & social proof",
                "Product/service highlights",
                "Promotions & special offers"
            ],
            "posting_frequency": {
                "instagram": "5x per week",
                "facebook": "3x per week",
                "email": "1x per week",
                "sms": "2x per month"
            },
            "kpis": ["engagement_rate", "reach", "website_clicks", "conversion_rate"],
            "quick_wins": [
                "Post 3 value-packed carousel posts this week",
                "Send a re-engagement email to your existing list",
                "Share a customer success story",
                "Run a 48-hour flash promotion"
            ]
        }

    def generate_content(self, channel: str, topic: str, tone: str = "professional",
                          campaign_id: Optional[int] = None) -> dict:
        prompt = f"""You are a social media expert. Create marketing content:
Channel: {channel}
Topic: {topic}
Tone: {tone}

Reply ONLY with a valid JSON object:
{{
  "main_content": "the post content here",
  "hashtags": ["#tag1", "#tag2"],
  "cta": "call to action here",
  "best_posting_time": "best time to post",
  "ab_variation": "alternative version of the post"
}}"""

        ai_response = _call_gemini(prompt)
        if ai_response:
            try:
                import re
                match = re.search(r'\{.*\}', ai_response, re.DOTALL)
                if match:
                    result = json.loads(match.group())
                    result["channel"] = channel
                    result["topic"] = topic
                    result["tone"] = tone
                    result["campaign_id"] = campaign_id
                    return result
            except Exception:
                pass

        # Fallback
        templates = CONTENT_TEMPLATES.get(channel, CONTENT_TEMPLATES["instagram"])
        main_content = random.choice(templates).format(topic=topic)
        hashtags = []
        if channel in ["instagram", "twitter"]:
            words = topic.lower().split()
            hashtags = [f"#{w.capitalize()}" for w in words[:3]] + ["#Marketing", "#SmallBusiness"]

        best_times = {
            "instagram": "Tuesday-Friday, 11am-1pm or 7pm-9pm",
            "facebook":  "Wednesday, 1pm-3pm",
            "twitter":   "Weekdays, 9am-11am",
            "email":     "Tuesday or Thursday, 10am-11am",
            "sms":       "Monday-Friday, 10am-12pm",
        }
        return {
            "main_content": main_content,
            "hashtags": hashtags,
            "cta": f"Learn more about {topic} - Link in bio!",
            "best_posting_time": best_times.get(channel, "Weekdays 10am-12pm"),
            "ab_variation": main_content.replace("🚀", "⭐").replace("🔥", "💡"),
            "channel": channel,
            "topic": topic,
            "tone": tone,
            "campaign_id": campaign_id
        }

    def generate_marketing_calendar(self, business_type: str, duration_weeks: int = 4) -> dict:
        channels = ["instagram", "facebook", "email", "sms"]
        calendar = {"weeks": [], "summary": {}}
        themes_pool = [
            "Brand Awareness", "Product Spotlight", "Customer Story",
            "Educational Content", "Behind the Scenes", "Promotion",
            "Community Engagement", "Seasonal Campaign"
        ]
        today = datetime.now()
        for week in range(1, duration_weeks + 1):
            week_start = today + timedelta(weeks=week - 1)
            week_theme = themes_pool[(week - 1) % len(themes_pool)]
            posts = []
            for day in range(7):
                date = week_start + timedelta(days=day)
                if day % 2 == 0:
                    channel = channels[day % len(channels)]
                    posts.append({
                        "date": date.strftime("%Y-%m-%d"),
                        "day": date.strftime("%A"),
                        "channel": channel,
                        "theme": week_theme,
                        "content_type": random.choice(["image", "carousel", "video", "story"]),
                        "suggested_topic": f"{week_theme} for {business_type.title()}"
                    })
            calendar["weeks"].append({
                "week_number": week,
                "theme": week_theme,
                "posts": posts,
                "goal": f"Increase {['reach','engagement','conversions','retention'][week % 4]}"
            })
        calendar["summary"] = {
            "total_posts": sum(len(w["posts"]) for w in calendar["weeks"]),
            "channels_covered": channels,
            "duration": f"{duration_weeks} weeks",
            "strategy": f"Consistent multi-channel marketing for {business_type}"
        }
        return calendar

    def handle_message(self, content: str) -> tuple[str, bool]:
        lower_content = content.lower()

        # Check escalation first
        if any(kw in lower_content for kw in ESCALATION_KEYWORDS):
            return (
                "We sincerely apologize for your experience. A senior team member will contact you within 1 hour.",
                True
            )

        # Check FAQ keywords
        for keyword, response in FAQ_RESPONSES.items():
            if keyword in lower_content:
                return response, False

        # Try Gemini
        prompt = f"""You are a helpful customer service assistant for a small business.
Reply to this customer message in 2-3 sentences, professionally and kindly:
\"{content}\"
If you truly cannot help, say a human agent will follow up shortly."""

        ai_response = _call_gemini(prompt)
        if ai_response:
            return ai_response.strip(), False

        # Generic fallback
        return (
            "Thank you for reaching out! We've received your message and will get back to you within 24 hours. "
            "For urgent matters, please call us directly.",
            False
        )

    def generate_recommendations(self, analytics: list) -> list:
        if not analytics:
            return [
                "Start posting consistently across 2-3 channels",
                "Focus on educational content to build authority",
                "Engage with your audience by replying to comments",
                "Set up email capture to build your list"
            ]
        channel_perf = {}
        for a in analytics:
            ch = a.channel
            if ch not in channel_perf:
                channel_perf[ch] = {"engagement": 0}
            channel_perf[ch]["engagement"] += a.engagement
        best_channel = max(channel_perf, key=lambda c: channel_perf[c]["engagement"]) if channel_perf else "instagram"
        return [
            f"Double down on {best_channel} - it's your best performing channel",
            "Post 20% more frequently on your top channel",
            "Repurpose top-performing content across other channels",
            "Test video content - it typically gets 3x more engagement",
            "Engage with comments within the first hour of posting"
        ]

    def get_top_channel(self, analytics: list) -> str:
        if not analytics:
            return "No data yet"
        channel_perf = {}
        for a in analytics:
            channel_perf[a.channel] = channel_perf.get(a.channel, 0) + a.engagement
        return max(channel_perf, key=channel_perf.get) if channel_perf else "No data"