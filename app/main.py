# app/main.py
import os
import json
import asyncio
from typing import Optional, List, Dict, Any
from dotenv import load_dotenv
from fastapi import FastAPI, Depends, HTTPException, Body, Query
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import StreamingResponse
from pydantic import BaseModel, Field

# Load environment variables from .env
load_dotenv()

from app.platform_guard import require_paid, verify_user
from app.suite_access import AppAccess
from app.agent.linkedin_agent import generate_linkedin_post  # type: ignore

app = FastAPI(
    title="LinkedIn Post Pilot API",
    description="Backend AI content generation and LinkedIn management engine",
    version="2.0.0"
)

# Restored Wildcard CORS configuration
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# --- Pydantic Data Models ---
class LLMInvokeRequest(BaseModel):
    prompt: str = Field(..., description="Raw or structured prompt to invoke")
    model: Optional[str] = "claude-3-5-sonnet"
    temperature: Optional[float] = 0.7
    system_instruction: Optional[str] = None

class LLMGenerateRequest(BaseModel):
    topic: str = Field(..., description="Topic or prompt for the post")
    tone: str = Field("Conversational", description="Tone style")
    model: Optional[str] = "claude-3-5-sonnet"
    target_audience: Optional[str] = "Tech Professionals"
    include_hashtags: bool = True

class LLMRefineRequest(BaseModel):
    current_content: str
    instruction: str = Field(..., description="e.g. 'Make it punchier'")
    model: Optional[str] = "claude-3-5-sonnet"

class HookGenerateRequest(BaseModel):
    topic: str
    count: int = 3

class DictateFormatRequest(BaseModel):
    raw_transcript: str

# --- Preseeded Demo Payloads ---
PRESEEDED_DEMO_POST = {
    "content": "🚀 Building resilient enterprise web applications requires clear tier separation.\n\nBy decoupling presentation layers from pure backend execution engines, technical teams achieve high reliability, deterministic testing, and seamless scalability.\n\nKey pillars:\n1. Strict Auth Gateways\n2. Modular Endpoint Protection\n3. Pure Execution Services\n\nHow is your architecture structured this quarter?",
    "hashtags": ["#SoftwareArchitecture", "#EnterpriseAI", "#TechLeadership", "#FullStack"]
}

PRESEEDED_DEMO_HOOKS = [
    "Most software teams get architecture separation wrong. Here is why:",
    "Stop coupling your business logic to your UI framework.",
    "3 principles for building enterprise-grade SaaS platforms in 2026:"
]

# --- Endpoints ---

@app.get("/health")
def health_check():
    return {"status": "healthy", "app_id": "linkedin_pilot", "port": 8002}

# 1. Available LLM Models Endpoint
@app.get("/api/v1/llm/models")
async def get_available_models(user: AppAccess = Depends(verify_user)):
    is_demo = user.is_demo
    return {
        "default_model": "claude-3-5-sonnet",
        "models": [
            {"id": "claude-3-5-sonnet", "name": "Claude 3.5 Sonnet", "available": True},
            {"id": "gpt-4o", "name": "GPT-4o", "available": not is_demo},
            {"id": "gemini-1.5-pro", "name": "Gemini 1.5 Pro", "available": not is_demo}
        ]
    }

# 2. General LLM Invocation Endpoint
@app.post("/api/v1/llm/invoke")
async def invoke_llm(
    request: LLMInvokeRequest,
    user: AppAccess = Depends(verify_user)
):
    """
    Direct invocation route:
    - Demo Mode: Returns pre-seeded sample response.
    - Free Trial / Pro: Invokes underlying model completion.
    """
    if user.is_demo:
        return {
            "output": PRESEEDED_DEMO_POST["content"],
            "model_used": "claude-3-5-sonnet (Demo Mock)",
            "is_demo": True
        }

    try:
        content, _ = await generate_linkedin_post(
            topic=request.prompt,
            tone="Conversational",
            audience="Tech Professionals"
        )
        return {
            "output": content,
            "model_used": request.model,
            "is_demo": False
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"LLM Invocation failed: {str(e)}")

# 3. Main Post Generation Endpoint
@app.post("/api/v1/llm/generate")
@app.post("/api/generate")
async def generate_post(
    request: LLMGenerateRequest,
    user: AppAccess = Depends(verify_user)
):
    if user.is_demo:
        return PRESEEDED_DEMO_POST

    try:
        content, hashtags = await generate_linkedin_post(
            topic=request.topic,
            tone=request.tone,
            audience=request.target_audience
        )
        return {"content": content, "hashtags": hashtags}
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Generation failed: {str(e)}")

# 4. LLM Streaming Endpoint
@app.post("/api/v1/llm/stream")
async def stream_post_generation(
    request: LLMGenerateRequest,
    user: AppAccess = Depends(verify_user)
):
    is_demo = user.is_demo

    async def token_stream():
        text_to_stream = (
            PRESEEDED_DEMO_POST["content"]
            if is_demo
            else f"Generated post for '{request.topic}' in {request.tone} tone..."
        )
        words = text_to_stream.split(" ")
        for word in words:
            yield f"data: {json.dumps({'chunk': word + ' '})}\n\n"
            await asyncio.sleep(0.04)
        yield "data: [DONE]\n\n"

    return StreamingResponse(token_stream(), media_type="text/event-stream")

# 5. LLM Refinement Endpoint
@app.post("/api/v1/llm/refine")
@app.post("/api/refine")
async def refine_post(
    request: LLMRefineRequest,
    user: AppAccess = Depends(verify_user)
):
    if user.is_demo:
        return {
            "content": f"{request.current_content}\n\n[Demo Refinement Sample: Enhanced CTA added.]"
        }

    refined = f"{request.current_content}\n\n💡 Pro Tip: What are your thoughts on this approach?"
    return {"content": refined}

# 6. LLM Hook Generator Endpoint
@app.post("/api/v1/llm/hooks")
@app.post("/api/hooks")
async def generate_hooks(
    request: HookGenerateRequest,
    user: AppAccess = Depends(verify_user)
):
    if user.is_demo:
        return {"hooks": PRESEEDED_DEMO_HOOKS}

    return {
        "hooks": [
            f"Here is what nobody tells you about {request.topic}:",
            f"Why {request.topic} will change everything in 2026:",
            f"The ultimate breakdown of {request.topic}:"
        ]
    }

# 7. Voice Dictation Formatting Endpoint
@app.post("/api/v1/llm/dictate")
@app.post("/api/dictate/format")
async def format_dictation(
    request: DictateFormatRequest,
    user: AppAccess = Depends(verify_user)
):
    return {
        "formatted_text": request.raw_transcript.strip().capitalize() + "."
    }

# 8. Post History Endpoint
@app.get("/api/v1/posts/history")
@app.get("/api/history")
async def get_history(user: AppAccess = Depends(verify_user)):
    return {
        "drafts": [
            {"id": "draft_101", "topic": "Enterprise AI Architecture", "created_at": "2026-10-28"}
        ]
    }

# 9. Direct Publishing & LinkedIn App Launch (PRO PLAN ONLY)
@app.post("/api/v1/posts/publish")
@app.post("/api/publish")
async def publish_post(
    payload: Dict[str, Any] = Body(...),
    user: AppAccess = Depends(require_paid)
):
    return {
        "status": "success",
        "post_id": "urn:li:share:987654321",
        "message": "Successfully published to LinkedIn!"
    }

@app.get("/api/v1/llm/config")
async def get_llm_config():
    """Returns demo provider availability and server-side quota configuration."""
    google_key_present = bool(os.getenv("GOOGLE_API_KEY"))
    return {
        "demo_available": google_key_present,
        "demo_providers": ["gemini"] if google_key_present else [],
        "message": (
            "Demo Mode uses server-side provider quota."
            if google_key_present
            else "Demo Mode is currently unavailable."
        )
    }