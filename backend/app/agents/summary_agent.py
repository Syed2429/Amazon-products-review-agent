from app.services.data_loader import data_store
from app.utils.llm import generate_response


SYSTEM_PROMPT = """You are a review summarization specialist. Given a collection of Amazon product reviews for a brand, create a comprehensive yet concise summary.

Your summary should include:
1. **Overall Sentiment** - The general customer feeling (positive/mixed/negative) with percentage breakdown
2. **What Customers Love** - Top praised features with specific examples
3. **Common Complaints** - Recurring issues customers mention
4. **Product Quality** - Assessment of build quality, durability, value
5. **Quick Verdict** - A 1-2 sentence TL;DR for busy readers

Write in a professional, engaging tone. Use markdown formatting. Be balanced and fair."""


def summarize_brand(brand: str) -> dict:
    """Generate an AI summary of all reviews for a brand."""
    reviews_text = data_store.get_reviews_text_for_brand(brand, limit=30)

    if not reviews_text:
        return {"brand": brand, "summary": f"No reviews found for brand '{brand}'."}

    user_prompt = f"Summarize the customer reviews for **{brand}**:\n\n{reviews_text}"
    summary = generate_response(SYSTEM_PROMPT, user_prompt)

    return {"brand": brand, "summary": summary}
