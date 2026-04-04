import { useState, useMemo, useEffect } from 'react';
import { ChevronUp, ChevronDown, Search, Sparkles, Filter, ChevronLeft, ChevronRight } from 'lucide-react';

export default function BrandTable({ brands, onSelectBrand, selectedBrand }) {
    const [sortKey, setSortKey] = useState('review_count');
    const [sortDir, setSortDir] = useState('desc');
    const [search, setSearch] = useState('');
    const [minRating, setMinRating] = useState(0);
    const [minReviews, setMinReviews] = useState(0);
    const [page, setPage] = useState(1);
    const rowsPerPage = 50;

    // Reset page to 1 when filters or sorting change
    useEffect(() => {
        setPage(1);
    }, [search, minRating, minReviews, sortKey, sortDir]);

    const handleSort = (key) => {
        if (sortKey === key) {
            setSortDir(sortDir === 'asc' ? 'desc' : 'asc');
        } else {
            setSortKey(key);
            setSortDir('desc');
        }
    };

    const filtered = useMemo(() => {
        let list = [...brands];

        // Search
        if (search) {
            list = list.filter(b => b.brand.toLowerCase().includes(search.toLowerCase()));
        }

        // Filters
        if (minRating > 0) {
            list = list.filter(b => b.rating >= minRating);
        }
        if (minReviews > 0) {
            list = list.filter(b => b.review_count >= minReviews);
        }

        // Sort
        list.sort((a, b) => {
            let av = a[sortKey];
            let bv = b[sortKey];

            if (typeof av === 'string' && typeof bv === 'string') {
                return sortDir === 'asc' ? av.localeCompare(bv) : bv.localeCompare(av);
            }

            av = Number(av) || 0;
            bv = Number(bv) || 0;
            return sortDir === 'asc' ? av - bv : bv - av;
        });
        return list;
    }, [brands, search, sortKey, sortDir, minRating, minReviews]);

    const totalPages = Math.ceil(filtered.length / rowsPerPage) || 1;
    const paginated = filtered.slice((page - 1) * rowsPerPage, page * rowsPerPage);

    const SortIcon = ({ col }) => {
        if (sortKey !== col) return <ChevronDown className="sort-icon inactive" size={14} />;
        return sortDir === 'asc'
            ? <ChevronUp className="sort-icon" size={14} />
            : <ChevronDown className="sort-icon" size={14} />;
    };

    const getSentimentColor = (score) => {
        if (score >= 0.6) return 'var(--emerald)';
        if (score >= 0.3) return 'var(--amber)';
        return 'var(--rose)';
    };

    return (
        <div className="brand-table-container glass-card">
            <div className="table-header">
                <h2>🏷️ Brand Overview</h2>
            </div>

            {/* Filters Section */}
            <div className="filters-bar" style={{ display: 'flex', gap: '12px', marginBottom: '16px', flexWrap: 'wrap' }}>
                <div className="search-box filter-control">
                    <Search size={16} />
                    <input
                        type="text"
                        placeholder="Search brands..."
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                    />
                </div>

                <div className="search-box filter-control">
                    <Filter size={16} />
                    <label style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Min Rating:</label>
                    <select
                        value={minRating}
                        onChange={(e) => setMinRating(Number(e.target.value))}
                    >
                        <option value={0}>All</option>
                        <option value={3}>3.0+</option>
                        <option value={4}>4.0+</option>
                        <option value={4.5}>4.5+</option>
                    </select>
                </div>

                <div className="search-box filter-control">
                    <Filter size={16} />
                    <label style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Min Reviews:</label>
                    <select
                        value={minReviews}
                        onChange={(e) => setMinReviews(Number(e.target.value))}
                    >
                        <option value={0}>All</option>
                        <option value={5}>5+</option>
                        <option value={20}>20+</option>
                        <option value={50}>50+</option>
                    </select>
                </div>
            </div>

            <div className="table-scroll">
                <table className="brand-table">
                    <thead>
                        <tr>
                            <th onClick={() => handleSort('brand')}>Brand <SortIcon col="brand" /></th>
                            <th onClick={() => handleSort('rating')}>Rating <SortIcon col="rating" /></th>
                            <th onClick={() => handleSort('avg_price')}>Avg Price <SortIcon col="avg_price" /></th>
                            <th onClick={() => handleSort('discount')}>Discount % <SortIcon col="discount" /></th>
                            <th onClick={() => handleSort('sentiment_score')}>Sentiment <SortIcon col="sentiment_score" /></th>
                            <th onClick={() => handleSort('review_count')}>Reviews <SortIcon col="review_count" /></th>
                            <th>Action</th>
                        </tr>
                    </thead>
                    <tbody>
                        {paginated.map((brand) => (
                            <tr
                                key={brand.brand}
                                className={selectedBrand === brand.brand ? 'selected' : ''}
                                onClick={() => onSelectBrand(brand.brand)}
                            >
                                <td className="brand-name">{brand.brand}</td>
                                <td><span className="rating-badge">⭐ {Number(brand.rating).toFixed(1)}</span></td>
                                <td>₹{brand.avg_price ? Number(brand.avg_price).toLocaleString('en-IN', { maximumFractionDigits: 0 }) : 'N/A'}</td>
                                <td>{Number(brand.discount).toFixed(0)}%</td>
                                <td>
                                    <div className="sentiment-bar-cell">
                                        <div
                                            className="sentiment-bar"
                                            style={{
                                                width: `${Math.min(100, Math.abs(brand.sentiment_score) * 100)}%`,
                                                background: getSentimentColor(brand.sentiment_score),
                                            }}
                                        />
                                        <span>{Number(brand.sentiment_score).toFixed(2)}</span>
                                    </div>
                                </td>
                                <td>{brand.review_count}</td>
                                <td>
                                    <button
                                        className="insight-btn"
                                        onClick={(e) => { e.stopPropagation(); onSelectBrand(brand.brand); }}
                                    >
                                        <Sparkles size={14} /> Analyze
                                    </button>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>

            <div className="table-footer" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '16px', padding: '0 8px' }}>
                <span style={{ color: 'var(--text-muted)' }}>
                    Showing {(page - 1) * rowsPerPage + 1} - {Math.min(page * rowsPerPage, filtered.length)} of {filtered.length} brands
                </span>
                <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
                    <button
                        onClick={() => setPage(p => Math.max(1, p - 1))}
                        disabled={page === 1}
                        style={{ display: 'flex', alignItems: 'center', padding: '4px 8px', background: 'rgba(255,255,255,0.05)', border: '1px solid var(--border)', borderRadius: 'var(--radius-sm)', color: page === 1 ? 'var(--text-muted)' : 'var(--text-primary)', cursor: page === 1 ? 'not-allowed' : 'pointer' }}
                    >
                        <ChevronLeft size={16} /> Prev
                    </button>
                    <span style={{ fontSize: '0.85rem' }}>Page {page} of {totalPages}</span>
                    <button
                        onClick={() => setPage(p => Math.min(totalPages, p + 1))}
                        disabled={page === totalPages}
                        style={{ display: 'flex', alignItems: 'center', padding: '4px 8px', background: 'rgba(255,255,255,0.05)', border: '1px solid var(--border)', borderRadius: 'var(--radius-sm)', color: page === totalPages ? 'var(--text-muted)' : 'var(--text-primary)', cursor: page === totalPages ? 'not-allowed' : 'pointer' }}
                    >
                        Next <ChevronRight size={16} />
                    </button>
                </div>
            </div>
        </div>
    );
}
