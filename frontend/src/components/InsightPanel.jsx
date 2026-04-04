import { useState } from 'react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { Sparkles, GitCompare, FileText, AlertTriangle, Loader2, X, Package } from 'lucide-react';
import { getInsight, getSummary, compareBrands, getAnomalies, getBrandDetail } from '../services/api';

export default function InsightPanel({ selectedBrand, brands }) {
    const [activeTab, setActiveTab] = useState('insight');
    const [loading, setLoading] = useState(false);
    const [result, setResult] = useState(null);
    const [compareBrand, setCompareBrand] = useState('');
    const [error, setError] = useState(null);

    const tabs = [
        { id: 'insight', label: 'Insights', icon: <Sparkles size={16} /> },
        { id: 'products', label: 'Products', icon: <Package size={16} /> },
        { id: 'summary', label: 'Summary', icon: <FileText size={16} /> },
        { id: 'compare', label: 'Compare', icon: <GitCompare size={16} /> },
        { id: 'anomalies', label: 'Anomalies', icon: <AlertTriangle size={16} /> },
    ];

    const handleAction = async (action) => {
        setLoading(true);
        setError(null);
        setResult(null);

        try {
            let res;
            switch (action) {
                case 'insight':
                    res = await getInsight(selectedBrand);
                    setResult({ type: 'insight', data: res.data });
                    break;
                case 'products':
                    res = await getBrandDetail(selectedBrand);
                    setResult({ type: 'products', data: res.data });
                    break;
                case 'summary':
                    res = await getSummary(selectedBrand);
                    setResult({ type: 'summary', data: res.data });
                    break;
                case 'compare':
                    if (!compareBrand) {
                        setError('Please select a second brand to compare');
                        setLoading(false);
                        return;
                    }
                    res = await compareBrands([selectedBrand, compareBrand]);
                    setResult({ type: 'compare', data: res.data });
                    break;
                case 'anomalies':
                    res = await getAnomalies(selectedBrand);
                    setResult({ type: 'anomalies', data: res.data });
                    break;
            }
        } catch (err) {
            setError(err.response?.data?.detail || err.message || 'Something went wrong');
        }
        setLoading(false);
    };

    const renderResult = () => {
        if (!result) return null;

        switch (result.type) {
            case 'insight':
                return (
                    <div className="ai-result">
                        <h3>🔍 Insights for {result.data.brand}</h3>
                        <ReactMarkdown remarkPlugins={[remarkGfm]}>{result.data.insight}</ReactMarkdown>
                    </div>
                );
            case 'summary':
                return (
                    <div className="ai-result">
                        <h3>📋 Summary for {result.data.brand}</h3>
                        <ReactMarkdown remarkPlugins={[remarkGfm]}>{result.data.summary}</ReactMarkdown>
                    </div>
                );
            case 'products':
                return (
                    <div className="ai-result">
                        <h3>📦 Product Drilldown for {result.data.brand_info.brand}</h3>
                        {result.data.products?.length > 0 ? (
                            <table style={{ width: '100%', fontSize: '0.8rem', marginTop: '12px' }}>
                                <thead>
                                    <tr>
                                        <th>Product Name</th>
                                        <th>Price</th>
                                        <th>Rating</th>
                                        <th>Reviews</th>
                                        <th>Sentiment</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {result.data.products.map((p, i) => (
                                        <tr key={i}>
                                            <td style={{ maxWidth: '200px', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{p.product_name}</td>
                                            <td>₹{p.price ? Number(p.price).toLocaleString('en-IN', { maximumFractionDigits: 0 }) : 'N/A'}</td>
                                            <td>⭐{Number(p.rating).toFixed(1)}</td>
                                            <td>{p.review_count}</td>
                                            <td>{Number(p.sentiment).toFixed(2)}</td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        ) : (
                            <p>No product data found.</p>
                        )}
                    </div>
                );
            case 'compare':
                return (
                    <div className="ai-result">
                        <h3>⚖️ Brand Comparison</h3>
                        <ReactMarkdown remarkPlugins={[remarkGfm]}>{result.data.comparison}</ReactMarkdown>
                    </div>
                );
            case 'anomalies':
                return (
                    <div className="ai-result">
                        <h3>⚠️ Anomaly Detection ({result.data.total_anomalies} found)</h3>
                        <ReactMarkdown remarkPlugins={[remarkGfm]}>{result.data.analysis}</ReactMarkdown>
                        {result.data.anomalies?.length > 0 && (
                            <div className="anomaly-list">
                                <h4>Sample Mismatches</h4>
                                {result.data.anomalies.slice(0, 5).map((a, i) => (
                                    <div key={i} className="anomaly-item">
                                        <span className="anomaly-brand">{a.brand}</span>
                                        <span className="anomaly-rating">⭐ {a.rating}</span>
                                        <span className={`anomaly-sentiment ${a.sentiment}`}>{a.sentiment}</span>
                                        <p>{String(a.review_title || '').substring(0, 100)}</p>
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>
                );
            default:
                return null;
        }
    };

    return (
        <div className="insight-panel glass-card">
            <div className="panel-header">
                <h2>🤖 Data & AI Analysis</h2>
                {selectedBrand && (
                    <span className="selected-brand-tag">
                        {selectedBrand}
                        <X size={14} style={{ cursor: 'pointer', marginLeft: 6 }} onClick={() => {/* handle clear if needed, passed from parent */ }} />
                    </span>
                )}
            </div>

            <div className="tabs">
                {tabs.map(tab => (
                    <button
                        key={tab.id}
                        className={`tab ${activeTab === tab.id ? 'active' : ''}`}
                        onClick={() => setActiveTab(tab.id)}
                    >
                        {tab.icon} {tab.label}
                    </button>
                ))}
            </div>

            <div className="tab-content">
                {activeTab === 'compare' && (
                    <div className="compare-selector">
                        <label>Compare with:</label>
                        <select
                            value={compareBrand}
                            onChange={(e) => setCompareBrand(e.target.value)}
                        >
                            <option value="">Select a brand...</option>
                            {brands
                                .filter(b => b.brand !== selectedBrand)
                                .slice(0, 50)
                                .map(b => (
                                    <option key={b.brand} value={b.brand}>{b.brand}</option>
                                ))
                            }
                        </select>
                    </div>
                )}

                {!selectedBrand && activeTab !== 'anomalies' ? (
                    <div className="empty-state">
                        <Sparkles size={48} />
                        <p>Select a brand from the table to unlock analysis</p>
                    </div>
                ) : (
                    <button
                        className="run-agent-btn"
                        onClick={() => handleAction(activeTab)}
                        disabled={loading}
                    >
                        {loading ? (
                            <><Loader2 size={18} className="spin" /> {activeTab === 'products' ? 'Loading Data...' : 'Analyzing...'}</>
                        ) : (
                            <><Sparkles size={18} /> {activeTab === 'products' ? 'Load Products Drilldown' : `Run ${tabs.find(t => t.id === activeTab)?.label} Agent`}</>
                        )}
                    </button>
                )}

                {error && <div className="error-msg">❌ {error}</div>}

                {loading && (
                    <div className="loading-skeleton">
                        <div className="skeleton-line w80" />
                        <div className="skeleton-line w60" />
                        <div className="skeleton-line w90" />
                        <div className="skeleton-line w40" />
                    </div>
                )}

                {renderResult()}
            </div>
        </div>
    );
}
