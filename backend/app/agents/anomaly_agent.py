from app.services.data_loader import data_store
from app.utils.llm import generate_response


SYSTEM_PROMPT = """You are an anomaly detection specialist for Amazon product reviews. You analyze cases where the star rating and sentiment of the review text don't match (mismatches).

For example:
- A 5-star review with negative text → potential fake review or confused customer
- A 1-star review with positive text → possible mistake or complex customer experience

For each mismatch, explain:
1. **What the mismatch is** - Rating vs actual sentiment
2. **Why it might exist** - Possible explanations
3. **Risk Level** - How concerning this mismatch is (Low/Medium/High)
4. **Recommendation** - Whether to flag, investigate, or ignore

Provide an overall summary of mismatch patterns and what they suggest about data quality or product issues.
Format with markdown."""


def detect_anomalies(brand: str = None) -> dict:
    """Detect and analyze rating-sentiment mismatches using AI."""
    anomaly_reviews = data_store.get_anomalies(brand=brand)

    brand_text = f"for the brand '{brand}'" if brand else "across all brands"

    if not anomaly_reviews:
        return {
            "total_anomalies": 0,
            "analysis": f"No rating-sentiment mismatches found {brand_text}. The ratings and review sentiments are well-aligned.",
            "anomalies": [],
        }

    # Prepare anomaly text for LLM
    anomaly_texts = []
    for r in anomaly_reviews[:15]:
        anomaly_texts.append(
            f"Product: {r.get('product_name', 'N/A')}\n"
            f"Brand: {r.get('brand', 'N/A')}\n"
            f"Rating: {r.get('rating', 'N/A')}/5\n"
            f"Sentiment: {r.get('sentiment', 'N/A')} (score: {r.get('sentiment_score', 'N/A')})\n"
            f"Review: {str(r.get('review_content', ''))[:250]}"
        )

    anomalies_text = "\n\n---\n\n".join(anomaly_texts)
    user_prompt = (
        f"Analyze these {len(anomaly_reviews)} rating-sentiment mismatches "
        f"found in Amazon reviews {brand_text}:\n\n{anomalies_text}"
    )

    analysis = generate_response(SYSTEM_PROMPT, user_prompt)

    return {
        "total_anomalies": len(anomaly_reviews),
        "analysis": analysis,
        "anomalies": anomaly_reviews[:20],
    }
