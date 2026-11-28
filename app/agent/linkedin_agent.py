# app/agent/linkedin_agent.py
from typing import Tuple, List, Optional
from app.services.linkedin_service import linkedin_service

async def generate_linkedin_post(
    topic: str, 
    tone: str = "Conversational", 
    audience: Optional[str] = "Tech Professionals"
) -> Tuple[str, List[str]]:
    """
    Agent route called directly by FastAPI endpoint handlers in app/main.py.
    """
    return await linkedin_service.generate_post_content(
        topic=topic,
        tone=tone,
        audience=audience or "Tech Professionals"
    )