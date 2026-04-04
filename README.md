# Amazon Review Analysis Dashboard 🚀

AI-powered Amazon product review analysis dashboard for electronics and cable products. Features sentiment analysis, brand comparison, and anomaly detection. Built with **FastAPI** + **React** + **Groq AI**.

### 🌍 Live Deployment
* **Frontend (Vercel)**: [https://amazon-products-review-agent.vercel.app](https://amazon-products-review-agent.vercel.app)
* **Backend (Render API)**: [https://amazon-products-review-agent.onrender.com/docs](https://amazon-products-review-agent.onrender.com/docs)

## 📊 Features

- **Dashboard Analytics** — Real-time stats across 1,166 electronics/cable reviews and 420 brands
- **Interactive Charts** — Sentiment distribution, rating distribution, brand rankings, scatter plots
- **Sortable Brand Table & Filters** — Filter by Minimum Rating, Minimum Reviews, and explore brands with `Avg Price` and sentiment visualization
- **Product Drilldown** — View specific product details (price, rating, reviews) for each brand
- **4 AI Agents** powered by Groq (LLaMA 3.3 70B):
  - 🔍 **Insight Agent** — Deep analysis of brand strengths/weaknesses
  - 📋 **Summary Agent** — Concise review summaries
  - ⚖️ **Comparison Agent** — Head-to-head brand comparison
  - ⚠️ **Anomaly Agent** — Rating-sentiment mismatch detection

## 🛠️ Tech Stack

| Layer | Technology |
|-------|-----------|
| Backend | FastAPI, Python, Pandas |
| Frontend | React, Vite, Recharts |
| AI/LLM | Groq (LLaMA 3.3 70B Versatile) |
| Design | Glassmorphism, Dark Mode |

## 📁 Project Structure

```text
project-root/
├── backend/
│   ├── app/
│   │   ├── main.py              # FastAPI entry point
│   │   ├── data/                # CSV data files
│   │   ├── api/routes.py        # API endpoints
│   │   ├── agents/              # 4 AI agents
│   │   ├── services/data_loader.py
│   │   └── utils/llm.py        # Groq LLM wrapper
│   ├── .env                     # GROQ_API_KEY
│   └── requirements.txt
│
├── frontend/
│   ├── src/
│   │   ├── pages/Dashboard.jsx
│   │   ├── components/
│   │   │   ├── BrandTable.jsx
│   │   │   ├── InsightPanel.jsx
│   │   │   └── Charts.jsx
│   │   ├── services/api.js
│   │   └── App.jsx
│   └── package.json
│
└── README.md
```

## ⚙️ Workflow & Architecture

The application is built on a multi-tier architecture to ensure clean separation of concerns and high-performance data delivery:

1. **Data Layer (`data_loader.py`)**: 
   - A Singleton pattern is used to load and parse the raw `final_reviews.csv` and `brand_summary.csv` into Pandas DataFrames into memory only once.
   - Cleans pricing currencies, formats percentages, aggregates reviews, and calculates derived metrics (like `Avg Price` per brand). 
2. **AI Layer (`agents/` & `llm.py`) & Context Injection**: 
   - Uses the highly-optimized **Groq API** connecting to `llama-3.3-70b-versatile` for blazing-fast inference. 
   - **Grounded AI Accuracy**: The agents are heavily grounded in the Amazon e-commerce dataset. Instead of using generic LLM knowledge, we inject specific review metadata, sentiment scores, and discount ratios directly into the context window (RAG-inspired approach) ensuring the agents output highly accurate, domain-specific insights without hallucination.
   - Four dedicated Agents handle precise prompts: **Insight Agent** (thematic analysis), **Comparison Agent** (benchmarking competitors), **Summary Agent** (concise overview), and **Anomaly Agent** (detecting text-to-rating mismatches).
3. **API Routing (`routes.py`)**: 
   - FastAPI endpoints surface the cleaned dataframe data and asynchronously delegate complex AI tasks to the agents.
4. **Presentation Layer (React + Vite)**: 
   - The frontend consumes the REST API. Contains a robust responsive UI using **Recharts** for visualizations, dynamic state-based tables for brand mapping, and a Markdown-aware Insight Panel that securely renders the Groq outputs.

## 🚀 Detailed Setup Instructions

Follow these steps to get the completely integrated Dashboard running on your local machine.

### 1. Backend Setup (FastAPI)

It is highly recommended to run the backend inside a Virtual Environment (`venv`) to prevent dependency conflicts.

```bash
# Navigate to the backend directory
cd backend

# Create a Python virtual environment
python -m venv venv

# Activate the virtual environment
# On Windows:
.\venv\Scripts\activate
# On macOS/Linux:
source venv/bin/activate

# Install the required dependencies
pip install -r requirements.txt
```

Create a `.env` file in the `backend/` root directory and add your Groq API key:
```ini
GROQ_API_KEY=your_actual_api_key_here
```
*(Get a free key at [console.groq.com](https://console.groq.com))*

Start the FastAPI server:
```bash
uvicorn app.main:app --reload --port 8000
```
*The API will be running at `http://localhost:8000` (interactive docs available at `http://localhost:8000/docs`).*

### 2. Frontend Setup (React/Vite)

Open a new terminal window / tab, and run:

```bash
# Navigate to the frontend directory
cd frontend

# Install Node dependencies
npm install

# Start the Vite development server
npm run dev
```

### 3. Open Dashboard

Navigate your browser to [http://localhost:5173](http://localhost:5173).

## 📡 API Endpoints

| Endpoint | Method | Description |
|----------|--------|-------------|
| `/api/brands` | GET | List all aggregated brands (with avg price, sentiment, etc.) |
| `/api/brands/{name}` | GET | Specific Brand details and its Product Drilldown |
| `/api/reviews` | GET | Paginated raw reviews across the dataset |
| `/api/stats` | GET | Global Dashboard stats for header cards and charts |
| `/api/agent/insight` | POST | Triggers AI thematic brand insights |
| `/api/agent/compare` | POST | Triggers AI head-to-head brand comparison |
| `/api/agent/summary` | POST | Triggers AI review summary generation |
| `/api/agent/anomalies` | GET | Triggers Anomaly detection & evaluation |

## 📌 Notes & Assumptions

- **Data-Only Mode**: The dashboard UI (charts, tables, drilldowns) operates flawlessly without an API key.
- **AI Analytics**: Groq features (Insights, Compare, Summary, Anomalies) require a valid `GROQ_API_KEY`.
- **Dataset Focus**: Analyzes over 1,166 real Amazon product reviews across 420 electronics and cable brands.