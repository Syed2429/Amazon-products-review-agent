import {
    PieChart, Pie, Cell, Tooltip, ResponsiveContainer, Legend,
    BarChart, Bar, XAxis, YAxis, CartesianGrid, LabelList, Label,
    ScatterChart, Scatter, ZAxis,
} from 'recharts';

const COLORS = {
    positive: '#10b981',
    negative: '#ef4444',
    neutral: '#f59e0b',
};

const BAR_COLORS = ['#3b82f6', '#8b5cf6', '#06b6d4', '#10b981', '#f59e0b', '#ef4444', '#ec4899', '#6366f1', '#14b8a6', '#f97316'];

const CustomTooltip = ({ active, payload, label }) => {
    if (!active || !payload?.length) return null;
    return (
        <div className="chart-tooltip">
            <p className="tooltip-label">{label || payload[0]?.name}</p>
            <p className="tooltip-value">{payload[0]?.value}</p>
        </div>
    );
};

export function SentimentPieChart({ data }) {
    if (!data) return null;
    const chartData = Object.entries(data).map(([name, value]) => ({ name, value }));

    return (
        <div className="chart-card glass-card">
            <h3>📊 Sentiment Distribution</h3>
            <ResponsiveContainer width="100%" height={320}>
                <PieChart margin={{ top: 20, right: 20, left: 20, bottom: 20 }}>
                    <Pie
                        data={chartData}
                        cx="50%"
                        cy="50%"
                        innerRadius={60}
                        outerRadius={100}
                        paddingAngle={5}
                        dataKey="value"
                        labelLine={true}
                        label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                        animationBegin={0}
                        animationDuration={800}
                    >
                        {chartData.map((entry, i) => (
                            <Cell key={i} fill={COLORS[entry.name] || BAR_COLORS[i % BAR_COLORS.length]} />
                        ))}
                    </Pie>
                    <Tooltip content={<CustomTooltip />} />
                    <Legend verticalAlign="bottom" height={36} />
                </PieChart>
            </ResponsiveContainer>
        </div>
    );
}

export function RatingBarChart({ data }) {
    if (!data) return null;
    const chartData = Object.entries(data)
        .map(([rating, count]) => ({ rating, count }))
        .sort((a, b) => parseFloat(a.rating) - parseFloat(b.rating));

    return (
        <div className="chart-card glass-card">
            <h3>⭐ Rating Distribution</h3>
            <ResponsiveContainer width="100%" height={320}>
                <BarChart data={chartData} margin={{ top: 20, right: 20, left: 0, bottom: 25 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.1)" vertical={false} />
                    <XAxis dataKey="rating" stroke="#94a3b8" fontSize={12}>
                        <Label value="Star Rating (1.0 - 5.0)" offset={-20} position="insideBottom" fill="#94a3b8" fontSize={12} />
                    </XAxis>
                    <YAxis stroke="#94a3b8" fontSize={12}>
                        <Label value="Number of Reviews" angle={-90} position="insideLeft" fill="#94a3b8" fontSize={12} style={{ textAnchor: 'middle' }} />
                    </YAxis>
                    <Tooltip content={<CustomTooltip />} />
                    <Bar
                        dataKey="count"
                        radius={[6, 6, 0, 0]}
                        animationBegin={0}
                        animationDuration={800}
                    >
                        <LabelList dataKey="count" position="top" fill="#94a3b8" fontSize={11} />
                        {chartData.map((_, i) => (
                            <Cell key={i} fill={BAR_COLORS[i % BAR_COLORS.length]} />
                        ))}
                    </Bar>
                </BarChart>
            </ResponsiveContainer>
        </div>
    );
}

export function TopBrandsChart({ data }) {
    if (!data?.length) return null;
    const chartData = data.slice(0, 10).reverse();

    return (
        <div className="chart-card glass-card">
            <h3>🏆 Top Brands by Reviews</h3>
            <ResponsiveContainer width="100%" height={320}>
                <BarChart data={chartData} layout="vertical" margin={{ top: 10, right: 40, left: 20, bottom: 25 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.1)" horizontal={false} />
                    <XAxis type="number" stroke="#94a3b8" fontSize={12}>
                        <Label value="Total Review Count" offset={-20} position="insideBottom" fill="#94a3b8" fontSize={12} />
                    </XAxis>
                    <YAxis dataKey="brand" type="category" stroke="#94a3b8" fontSize={11} width={100} />
                    <Tooltip content={<CustomTooltip />} />
                    <Bar
                        dataKey="review_count"
                        radius={[0, 6, 6, 0]}
                        animationBegin={200}
                        animationDuration={800}
                    >
                        <LabelList dataKey="review_count" position="right" fill="#94a3b8" fontSize={11} />
                        {chartData.map((_, i) => (
                            <Cell key={i} fill={BAR_COLORS[i % BAR_COLORS.length]} />
                        ))}
                    </Bar>
                </BarChart>
            </ResponsiveContainer>
        </div>
    );
}

export function SentimentScatterChart({ brands }) {
    if (!brands?.length) return null;
    const chartData = brands
        .filter(b => b.review_count >= 2)
        .slice(0, 60)
        .map(b => ({
            brand: b.brand,
            rating: Number(b.rating) || 0,
            sentiment: Number(b.sentiment_score) || 0,
            reviews: Number(b.review_count) || 1,
        }));

    return (
        <div className="chart-card glass-card">
            <h3>🔬 Rating vs Sentiment</h3>
            <ResponsiveContainer width="100%" height={320}>
                <ScatterChart margin={{ top: 20, right: 20, left: 10, bottom: 25 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.1)" />
                    <XAxis dataKey="rating" name="Rating" stroke="#94a3b8" fontSize={12} type="number" domain={['auto', 'auto']}>
                        <Label value="Average Star Rating" offset={-20} position="insideBottom" fill="#94a3b8" fontSize={12} />
                    </XAxis>
                    <YAxis dataKey="sentiment" name="Sentiment" stroke="#94a3b8" fontSize={12} type="number" domain={['auto', 'auto']}>
                        <Label value="Sentiment Score (-1.0 to 1.0)" angle={-90} position="insideLeft" fill="#94a3b8" fontSize={12} style={{ textAnchor: 'middle' }} />
                    </YAxis>
                    <ZAxis dataKey="reviews" range={[40, 400]} name="Reviews" />
                    <Tooltip
                        cursor={{ strokeDasharray: '3 3' }}
                        content={({ active, payload }) => {
                            if (!active || !payload?.length) return null;
                            const d = payload[0]?.payload;
                            return (
                                <div className="chart-tooltip">
                                    <p className="tooltip-label">{d?.brand}</p>
                                    <p>Rating: {d?.rating?.toFixed(2)}</p>
                                    <p>Sentiment: {d?.sentiment?.toFixed(2)}</p>
                                    <p>Reviews: {d?.reviews}</p>
                                </div>
                            );
                        }}
                    />
                    <Scatter
                        data={chartData}
                        fill="#3b82f6"
                        fillOpacity={0.6}
                        animationBegin={300}
                        animationDuration={800}
                    />
                </ScatterChart>
            </ResponsiveContainer>
        </div>
    );
}
