import pandas as pd
import os
import re

DATA_DIR = os.path.join(os.path.dirname(os.path.dirname(__file__)), "data")


def _parse_price(price_str):
    """Parse ₹-prefixed price strings like '₹1,099' to float."""
    if pd.isna(price_str):
        return 0.0
    cleaned = re.sub(r"[₹,]", "", str(price_str).strip())
    try:
        return float(cleaned)
    except ValueError:
        return 0.0


def _parse_percentage(pct_str):
    """Parse percentage strings like '64%' to float."""
    if pd.isna(pct_str):
        return 0.0
    cleaned = str(pct_str).replace("%", "").strip()
    try:
        return float(cleaned)
    except ValueError:
        return 0.0


def _parse_rating_count(count_str):
    """Parse rating count strings like '24,269' to int."""
    if pd.isna(count_str):
        return 0
    cleaned = str(count_str).replace(",", "").strip()
    try:
        return int(float(cleaned))
    except ValueError:
        return 0


class DataStore:
    """Singleton data store for CSV data."""

    _instance = None

    def __new__(cls):
        if cls._instance is None:
            cls._instance = super().__new__(cls)
            cls._instance._loaded = False
        return cls._instance

    def load(self):
        if self._loaded:
            return

        # Load final reviews
        reviews_path = os.path.join(DATA_DIR, "final_reviews.csv")
        self.reviews_df = pd.read_csv(reviews_path, encoding="utf-8")

        # Clean up columns
        self.reviews_df["discounted_price_num"] = self.reviews_df["discounted_price"].apply(_parse_price)
        self.reviews_df["actual_price_num"] = self.reviews_df["actual_price"].apply(_parse_price)
        self.reviews_df["discount_pct"] = self.reviews_df["discount_percentage"].apply(_parse_percentage)
        self.reviews_df["rating"] = pd.to_numeric(self.reviews_df["rating"], errors="coerce")
        self.reviews_df["rating_count_num"] = self.reviews_df["rating_count"].apply(_parse_rating_count)
        self.reviews_df["sentiment_score"] = pd.to_numeric(self.reviews_df["sentiment_score"], errors="coerce")

        # Load brand summary
        brand_path = os.path.join(DATA_DIR, "brand_summary.csv")
        self.brand_df = pd.read_csv(brand_path, encoding="utf-8")
        self.brand_df["rating"] = pd.to_numeric(self.brand_df["rating"], errors="coerce")
        self.brand_df["discount"] = pd.to_numeric(self.brand_df["discount"], errors="coerce")
        self.brand_df["sentiment_score"] = pd.to_numeric(self.brand_df["sentiment_score"], errors="coerce")
        self.brand_df["review_count"] = pd.to_numeric(self.brand_df["review_count"], errors="coerce")

        self._loaded = True

    def get_all_brands(self):
        self.load()
        df = self.brand_df.copy()
        avg_prices = self.reviews_df.groupby(self.reviews_df['brand'].str.lower())['discounted_price_num'].mean().to_dict()
        df['avg_price'] = df['brand'].str.lower().map(avg_prices)
        df = df.sort_values("review_count", ascending=False)
        return df.to_dict(orient="records")

    def get_brand_detail(self, brand_name: str):
        self.load()
        brand_row = self.brand_df[self.brand_df["brand"].str.lower() == brand_name.lower()]
        if brand_row.empty:
            return None
        reviews = self.reviews_df[self.reviews_df["brand"].str.lower() == brand_name.lower()]
        
        products_df = reviews.groupby("product_id").agg(
            product_name=("product_name", "first"),
            price=("discounted_price_num", "mean"),
            list_price=("actual_price_num", "mean"),
            discount=("discount_pct", "mean"),
            rating=("rating", "mean"),
            sentiment=("sentiment_score", "mean"),
            review_count=("product_id", "count")
        ).reset_index().sort_values("review_count", ascending=False)
        
        brand_info = brand_row.iloc[0].to_dict()
        brand_info['avg_price'] = reviews['discounted_price_num'].mean()
        
        return {
            "brand_info": brand_info,
            "products": products_df.to_dict(orient="records"),
            "reviews": reviews[
                ["product_id", "product_name", "rating", "review_title",
                 "review_content", "sentiment", "sentiment_score", "mismatch", "discount_pct"]
            ].head(50).to_dict(orient="records"),
            "total_reviews": len(reviews),
        }

    def get_reviews(self, brand: str = None, sentiment: str = None, page: int = 1, per_page: int = 20):
        self.load()
        df = self.reviews_df.copy()
        if brand:
            df = df[df["brand"].str.lower() == brand.lower()]
        if sentiment:
            df = df[df["sentiment"].str.lower() == sentiment.lower()]

        total = len(df)
        start = (page - 1) * per_page
        end = start + per_page
        page_df = df.iloc[start:end]

        return {
            "reviews": page_df[
                ["product_id", "product_name", "brand", "rating", "review_title",
                 "review_content", "sentiment", "sentiment_score", "mismatch",
                 "discounted_price", "actual_price", "discount_pct", "category"]
            ].to_dict(orient="records"),
            "total": total,
            "page": page,
            "per_page": per_page,
            "total_pages": max(1, (total + per_page - 1) // per_page),
        }

    def get_stats(self):
        self.load()
        reviews = self.reviews_df
        brands = self.brand_df

        # Sentiment distribution
        sentiment_dist = reviews["sentiment"].value_counts().to_dict()

        # Rating distribution
        rating_dist = reviews["rating"].dropna().apply(lambda x: str(round(x, 1))).value_counts().sort_index().to_dict()

        # Top brands by review count
        top_brands = brands.nlargest(10, "review_count")[["brand", "rating", "sentiment_score", "review_count"]].to_dict(orient="records")

        # Mismatch stats
        mismatch_count = int(reviews["mismatch"].astype(str).str.lower().eq("true").sum())

        return {
            "total_reviews": len(reviews),
            "total_brands": len(brands),
            "total_products": reviews["product_id"].nunique(),
            "avg_rating": round(float(reviews["rating"].mean()), 2),
            "avg_sentiment": round(float(reviews["sentiment_score"].mean()), 3),
            "avg_discount": round(float(reviews["discount_pct"].mean()), 1),
            "sentiment_distribution": sentiment_dist,
            "rating_distribution": rating_dist,
            "top_brands": top_brands,
            "mismatch_count": mismatch_count,
        }

    def get_anomalies(self, brand: str = None):
        self.load()
        mismatches = self.reviews_df[self.reviews_df["mismatch"].astype(str).str.lower() == "true"]
        if brand:
            mismatches = mismatches[mismatches["brand"].str.lower() == brand.lower()]
            
        return mismatches[
            ["product_id", "product_name", "brand", "rating", "review_title",
             "review_content", "sentiment", "sentiment_score", "mismatch"]
        ].head(50).to_dict(orient="records")

    def get_reviews_text_for_brand(self, brand_name: str, limit: int = 30):
        self.load()
        reviews = self.reviews_df[self.reviews_df["brand"].str.lower() == brand_name.lower()]
        subset = reviews.head(limit)
        texts = []
        for _, row in subset.iterrows():
            texts.append(
                f"Product: {row.get('product_name', 'N/A')}\n"
                f"Rating: {row.get('rating', 'N/A')}/5\n"
                f"Sentiment: {row.get('sentiment', 'N/A')} (score: {row.get('sentiment_score', 'N/A')})\n"
                f"Review: {str(row.get('review_content', ''))[:300]}\n"
            )
        return "\n---\n".join(texts)

    def get_comparison_data(self, brand_names: list):
        self.load()
        results = []
        for name in brand_names:
            brand_row = self.brand_df[self.brand_df["brand"].str.lower() == name.lower()]
            if not brand_row.empty:
                info = brand_row.iloc[0].to_dict()
                reviews = self.reviews_df[self.reviews_df["brand"].str.lower() == name.lower()]
                info["total_reviews"] = len(reviews)
                info["sample_reviews"] = reviews.head(10)["review_content"].tolist()
                results.append(info)
        return results


data_store = DataStore()
