import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { getItems, deleteItem } from '../data/itemsStore';

export default function ItemsListPage() {
    const [items, setItems] = useState(() => getItems());
    const [search, setSearch] = useState('');
    const navigate = useNavigate();

    const handleDelete = (id, title) => {
        if (!window.confirm(`Delete "${title}"?`)) return;
        const nextItems = deleteItem(id);
        setItems(nextItems);
    };

    const filtered = items.filter((item) =>
        item.title.toLowerCase().includes(search.toLowerCase()) ||
        item.category.toLowerCase().includes(search.toLowerCase())
    );

    return (
        <div style={{ maxWidth: '820px', margin: '28px auto', padding: '0 16px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '12px', marginBottom: '20px' }}>
                <h2 style={{ margin: 0 }}>All Items ({filtered.length})</h2>
                <Link
                    to="/create"
                    style={{
                        padding: '8px 14px',
                        backgroundColor: '#2563eb',
                        color: '#fff',
                        textDecoration: 'none',
                        borderRadius: '6px',
                        fontWeight: '600',
                    }}
                >
                    + Create Item
                </Link>
            </div>

            <input
                type="text"
                placeholder="Search by title or category..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                style={{
                    width: '100%',
                    padding: '10px 12px',
                    marginBottom: '18px',
                    borderRadius: '6px',
                    border: '1px solid #cbd5e1',
                    boxSizing: 'border-box',
                }}
            />

            {filtered.length === 0 ? (
                <p style={{ color: '#64748b' }}>No matching items found.</p>
            ) : (
                <div style={{ display: 'grid', gap: '12px' }}>
                    {filtered.map((item) => (
                        <div
                            key={item.id}
                            style={{
                                display: 'flex',
                                justifyContent: 'space-between',
                                alignItems: 'center',
                                padding: '14px 16px',
                                border: '1px solid #e2e8f0',
                                borderRadius: '8px',
                                backgroundColor: '#ffffff',
                            }}
                        >
                            <div>
                                <Link
                                    to={`/items/${item.id}`}
                                    style={{ fontWeight: '700', fontSize: '16px', color: '#0f172a', textDecoration: 'none' }}
                                >
                                    {item.title}
                                </Link>
                                <div style={{ fontSize: '13px', color: '#64748b', marginTop: '4px' }}>
                                    {item.category} • {item.status}
                                </div>
                            </div>

                            <div style={{ display: 'flex', gap: '8px' }}>
                                <button
                                    type="button"
                                    onClick={() => navigate(`/items/${item.id}/edit`)}
                                    style={{
                                        padding: '6px 12px',
                                        borderRadius: '6px',
                                        border: '1px solid #cbd5e1',
                                        backgroundColor: '#f8fafc',
                                        cursor: 'pointer',
                                    }}
                                >
                                    Edit
                                </button>
                                <button
                                    type="button"
                                    onClick={() => handleDelete(item.id, item.title)}
                                    style={{
                                        padding: '6px 12px',
                                        borderRadius: '6px',
                                        border: 'none',
                                        backgroundColor: '#dc2626',
                                        color: '#fff',
                                        cursor: 'pointer',
                                    }}
                                >
                                    Delete
                                </button>
                            </div>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
}