from app.services.data_loader import data_store
from app.utils.llm import generate_response


SYSTEM_PROMPT = """You are an expert product review analyst. Given a set of Amazon product reviews for a specific brand, generate deep actionable insights.

Your analysis should include:
1. **Key Themes** - Top 3-5 recurring themes in reviews
2. **Strengths** - What customers love most (with evidence from reviews)
3. **Weaknesses** - Common complaints and pain points
4. **Executive Recommendations** - What the dashboard suggests a decision-maker should do next
5. **Overall Verdict** - A concise 2-3 sentence summary

Format your response with clear markdown headings and bullet points. Be specific, cite review examples and scraped data where possible."""


def get_brand_insights(brand: str) -> dict:
    """Generate AI-powered insights for a specific brand."""
    reviews_text = data_store.get_reviews_text_for_brand(brand, limit=30)

    if not reviews_text:
        return {"brand": brand, "insight": f"No reviews found for brand '{brand}'."}

    user_prompt = f"Analyze these reviews for the brand **{brand}**:\n\n{reviews_text}"
    insight = generate_response(SYSTEM_PROMPT, user_prompt)

    return {"brand": brand, "insight": insight}
