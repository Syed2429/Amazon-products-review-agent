from fastapi import APIRouter, Query
from pydantic import BaseModel
from typing import List, Optional

from app.services.data_loader import data_store
from app.agents.insight_agent import get_brand_insights
from app.agents.comparison_agent import compare_brands
from app.agents.summary_agent import summarize_brand
from app.agents.anomaly_agent import detect_anomalies

router = APIRouter(prefix="/api")


# --- Pydantic Models ---

class BrandRequest(BaseModel):
    brand: str


class CompareRequest(BaseModel):
    brands: List[str]


# --- Data Endpoints ---

@router.get("/brands")
def list_brands():
    """Get all brands with summary statistics."""
    brands = data_store.get_all_brands()
    return {"brands": brands, "total": len(brands)}


@router.get("/brands/{brand_name}")
def get_brand(brand_name: str):
    """Get detailed info for a specific brand."""
    detail = data_store.get_brand_detail(brand_name)
    if not detail:
        return {"error": f"Brand '{brand_name}' not found"}
    return detail


@router.get("/reviews")
def list_reviews(
    brand: Optional[str] = Query(None),
    sentiment: Optional[str] = Query(None),
    page: int = Query(1, ge=1),
    per_page: int = Query(20, ge=1, le=100),
):
    """Get paginated reviews with optional filters."""
    return data_store.get_reviews(brand=brand, sentiment=sentiment, page=page, per_page=per_page)


@router.get("/stats")
def get_stats():
    """Get dashboard statistics."""
    return data_store.get_stats()


# --- AI Agent Endpoints ---

@router.post("/agent/insight")
def agent_insight(req: BrandRequest):
    """Generate AI insights for a brand."""
    return get_brand_insights(req.brand)


@router.post("/agent/compare")
def agent_compare(req: CompareRequest):
    """Compare multiple brands using AI."""
    return compare_brands(req.brands)


@router.post("/agent/summary")
def agent_summary(req: BrandRequest):
    """Generate AI summary for a brand."""
    return summarize_brand(req.brand)


@router.get("/agent/anomalies")
def agent_anomalies(brand: Optional[str] = Query(None)):
    """Detect rating-sentiment anomalies."""
    return detect_anomalies(brand=brand)
