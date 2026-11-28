# app/services/linkedin_service.py
import os
from typing import Tuple, List, Optional

class LinkedInService:
    def __init__(self):
        self.openai_api_key = os.getenv("OPENAI_API_KEY")
        self.anthropic_api_key = os.getenv("ANTHROPIC_API_KEY")

    async def generate_post_content(
        self, 
        topic: str, 
        tone: str = "Conversational", 
        audience: str = "Tech Professionals"
    ) -> Tuple[str, List[str]]:
        """
        Executes live LLM completions via OpenAI or Anthropic SDKs if API keys are set.
        Falls back to structured template generation if keys are absent.
        """
        # 1. Live OpenAI Integration
        if self.openai_api_key:
            try:
                import openai
                client = openai.AsyncOpenAI(api_key=self.openai_api_key)
                response = await client.chat.completions.create(
                    model="gpt-4o",
                    messages=[
                        {"role": "system", "content": f"You are a top-tier LinkedIn post creator. Write in a {tone} tone for {audience}."},
                        {"role": "user", "content": f"Write an engaging LinkedIn post about: {topic}. Return the post followed by 4 relevant hashtags."}
                    ]
                )
                raw_text = response.choices[0].message.content or ""
                lines = raw_text.strip().split("\n")
                hashtags = [word for word in lines[-1].split() if word.startswith("#")] if lines else []
                content = "\n".join(lines[:-1]) if hashtags else raw_text
                return content, hashtags or ["#TechLeadership", "#AI", "#SaaS", "#Engineering"]
            except Exception as e:
                print(f"OpenAI completion failed, using fallback: {e}")

        # 2. Live Anthropic Integration
        elif self.anthropic_api_key:
            try:
                import anthropic
                client = anthropic.AsyncAnthropic(api_key=self.anthropic_api_key)
                response = await client.messages.create(
                    model="claude-3-5-sonnet-20241022",
                    max_tokens=1000,
                    system=f"Write a LinkedIn post in a {tone} tone for {audience}.",
                    messages=[{"role": "user", "content": f"Topic: {topic}"}]
                )
                content = response.content[0].text
                hashtags = ["#EnterpriseAI", "#SoftwareEngineering", "#TechLeadership", "#SaaS"]
                return content, hashtags
            except Exception as e:
                print(f"Anthropic completion failed, using fallback: {e}")

        # 3. Structured Fallback (When no keys configured)
        content = (
            f"🚀 {topic}\n\n"
            f"When building scalable software systems, keeping your execution tier decoupled "
            f"from presentation layers is critical for reliability and long-term maintainability.\n\n"
            f"Key takeaways for {audience}:\n"
            f"1. Enforce strict API authentication gateways.\n"
            f"2. Keep domain business logic deterministic.\n"
            f"3. Modularize platform entitlement features.\n\n"
            f"What is your team's top architectural priority this quarter?"
        )
        hashtags = ["#SoftwareEngineering", "#TechLeadership", "#EnterpriseAI", "#SaaS"]
        return content, hashtags

# Export singleton instance
linkedin_service = LinkedInService()