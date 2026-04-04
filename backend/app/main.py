from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from dotenv import load_dotenv

load_dotenv()

from app.api.routes import router
from app.services.data_loader import data_store

import utils.transport
import utils.session
app = FastAPI(
    title="Amazon Review Analysis API",
    description="AI-powered Amazon product review analysis dashboard",
    version="1.0.0",
)

# CORS - allow frontend dev server
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(router)


@app.on_event("startup")
async def startup():
    """Load data on startup."""
    data_store.load()
    print("✅ Data loaded successfully!")
    print(f"   📦 Reviews: {len(data_store.reviews_df)} rows")
    print(f"   🏷️  Brands: {len(data_store.brand_df)} rows")


@app.get("/")
def root():
    return {
        "message": "Amazon Review Analysis API",
        "docs": "/docs",
        "endpoints": {
            "brands": "/api/brands",
            "reviews": "/api/reviews",
            "stats": "/api/stats",
            "ai_insight": "/api/agent/insight",
            "ai_compare": "/api/agent/compare",
            "ai_summary": "/api/agent/summary",
            "ai_anomalies": "/api/agent/anomalies",
        },
    }
