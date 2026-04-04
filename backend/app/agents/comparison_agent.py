from app.services.data_loader import data_store
from app.utils.llm import generate_response


SYSTEM_PROMPT = """You are a product comparison analyst. Given data for multiple Amazon brands, provide a detailed comparative analysis.

Your comparison should include:
1. **Rating Comparison** - Which brand has better ratings and by how much
2. **Sentiment Analysis** - Compare customer sentiment scores
3. **Value Proposition** - Identify where value is strongest between the brands based on scraped pricing/discount data 
4. **Review Volume** - Which brand has more reviews (indicates popularity)
5. **Strategic Winner & Next Steps** - Explain synthesis of reviews to determine why one brand appears to be winning, and what a decision-maker should do next.

Format with markdown. Use a comparison table where helpful. Be data-driven and specific."""


def compare_brands(brand_names: list) -> dict:
    """Compare multiple brands using AI analysis."""
    comparison_data = data_store.get_comparison_data(brand_names)

    if len(comparison_data) < 2:
        return {
            "brands": brand_names,
            "comparison": "Could not find enough brands to compare. Please check the brand names.",
        }

    # Build comparison prompt
    brand_summaries = []
    for info in comparison_data:
        sample_reviews = info.get("sample_reviews", [])
        reviews_preview = " | ".join([str(r)[:150] for r in sample_reviews[:5]])
        brand_summaries.append(
            f"**{info['brand']}**: Rating={info.get('rating', 'N/A')}, "
            f"Sentiment={info.get('sentiment_score', 'N/A')}, "
            f"Discount={info.get('discount', 'N/A')}%, "
            f"Reviews={info.get('total_reviews', 'N/A')}\n"
            f"Sample reviews: {reviews_preview}"
        )

    brands_text = "\n\n".join(brand_summaries)
    user_prompt = f"Compare these Amazon brands:\n\n{brands_text}"

    comparison = generate_response(SYSTEM_PROMPT, user_prompt)
    return {"brands": brand_names, "comparison": comparison}
