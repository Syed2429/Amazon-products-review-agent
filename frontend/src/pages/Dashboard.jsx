import { useState, useEffect } from 'react';
import { Package, Star, TrendingUp, AlertTriangle, Activity, Zap } from 'lucide-react';
import { getStats, getBrands } from '../services/api';
import BrandTable from '../components/BrandTable';
import InsightPanel from '../components/InsightPanel';
import { SentimentPieChart, RatingBarChart, TopBrandsChart, SentimentScatterChart } from '../components/Charts';

export default function Dashboard() {
    const [stats, setStats] = useState(null);
    const [brands, setBrands] = useState([]);
    const [selectedBrand, setSelectedBrand] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchData = async () => {
            try {
                const [statsRes, brandsRes] = await Promise.all([
                    getStats(),
                    getBrands(),
                ]);
                setStats(statsRes.data);
                setBrands(brandsRes.data.brands || []);
            } catch (err) {
                console.error('Failed to load data:', err);
            }
            setLoading(false);
        };
        fetchData();
    }, []);

    if (loading) {
        return (
            <div className="loading-screen">
                <div className="loader-ring" />
                <p>Loading dashboard data...</p>
            </div>
        );
    }

    const statCards = stats ? [
        { label: 'Total Reviews', value: stats.total_reviews?.toLocaleString(), icon: <Package size={24} />, color: 'var(--blue)' },
        { label: 'Total Brands', value: stats.total_brands, icon: <Star size={24} />, color: 'var(--purple)' },
        { label: 'Avg Rating', value: stats.avg_rating?.toFixed(1), icon: <TrendingUp size={24} />, color: 'var(--emerald)' },
        { label: 'Avg Sentiment', value: stats.avg_sentiment?.toFixed(3), icon: <Activity size={24} />, color: 'var(--amber)' },
        { label: 'Products', value: stats.total_products, icon: <Zap size={24} />, color: 'var(--cyan)' },
        { label: 'Anomalies', value: stats.mismatch_count, icon: <AlertTriangle size={24} />, color: 'var(--rose)' },
    ] : [];

    return (
        <div className="dashboard">
            {/* Hero Section */}
            <header className="dashboard-hero">
                <div className="hero-content">
                    <div className="hero-badge">AI-Powered Analytics</div>
                    <h1>Amazon Review Dashboard</h1>
                    <p>Deep analysis of {stats?.total_reviews?.toLocaleString()} reviews across {stats?.total_brands} brands using AI agents</p>
                </div>
                <div className="hero-glow" />
            </header>

            {/* Stat Cards */}
            <section className="stat-cards">
                {statCards.map((card, i) => (
                    <div key={i} className="stat-card glass-card" style={{ '--accent': card.color, animationDelay: `${i * 0.1}s` }}>
                        <div className="stat-icon" style={{ color: card.color }}>{card.icon}</div>
                        <div className="stat-info">
                            <span className="stat-value">{card.value}</span>
                            <span className="stat-label">{card.label}</span>
                        </div>
                    </div>
                ))}
            </section>

            {/* Charts Grid */}
            <section className="charts-grid">
                <SentimentPieChart data={stats?.sentiment_distribution} />
                <RatingBarChart data={stats?.rating_distribution} />
                <TopBrandsChart data={stats?.top_brands} />
                <SentimentScatterChart brands={brands} />
            </section>

            {/* Brand Table + AI Panel */}
            <section className="analysis-section">
                <BrandTable
                    brands={brands}
                    onSelectBrand={setSelectedBrand}
                    selectedBrand={selectedBrand}
                />
                <InsightPanel
                    selectedBrand={selectedBrand}
                    brands={brands}
                />
            </section>
        </div>
    );
}
