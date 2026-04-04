import os
from dotenv import load_dotenv

load_dotenv()

GROQ_API_KEY = os.getenv("GROQ_API_KEY", "")
MODEL = "llama-3.3-70b-versatile"


def generate_response(system_prompt: str, user_prompt: str) -> str:
    """Generate a response using Groq's LLM API."""
    if not GROQ_API_KEY or GROQ_API_KEY == "your_groq_api_key_here":
        return (
            "⚠️ AI features are unavailable. Please set your GROQ_API_KEY "
            "in the backend/.env file. Get a free key at https://console.groq.com"
        )

    try:
        from groq import Groq
        import httpx

        # Create explicit httpx client to avoid proxies kwarg issue
        http_client = httpx.Client()
        client = Groq(api_key=GROQ_API_KEY, http_client=http_client)
        chat_completion = client.chat.completions.create(
            messages=[
                {"role": "system", "content": system_prompt},
                {"role": "user", "content": user_prompt},
            ],
            model=MODEL,
            temperature=0.7,
            max_tokens=2048,
        )
        return chat_completion.choices[0].message.content
    except Exception as e:
        return f"❌ Error generating AI response: {str(e)}"

