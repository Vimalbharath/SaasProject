import { useState, useEffect } from 'react';
import { useNavigate, useParams, Link } from 'react-router-dom';
import { createItem, getItemById, updateItem } from '../data/itemsStore';

export default function ItemFormPage({ mode = 'create' }) {
    const { id } = useParams();
    const navigate = useNavigate();
    const isEdit = mode === 'edit';

    const [title, setTitle] = useState('');
    const [category, setCategory] = useState('General');
    const [status, setStatus] = useState('Active');
    const [error, setError] = useState('');

    useEffect(() => {
        if (isEdit && id) {
            const existing = getItemById(id);
            if (existing) {
                setTitle(existing.title);
                setCategory(existing.category);
                setStatus(existing.status);
            }
        } else {
            setTitle('');
            setCategory('General');
            setStatus('Active');
        }
    }, [isEdit, id]);

    const handleSubmit = (e) => {
        e.preventDefault();
        if (!title.trim()) {
            setError('Title is required.');
            return;
        }

        if (isEdit) {
            updateItem(id, { title, category, status });
        } else {
            createItem({ title, category, status });
        }

        navigate('/');
    };

    return (
        <div style={{ maxWidth: '520px', margin: '28px auto', padding: '0 16px' }}>
            <h2 style={{ marginBottom: '16px' }}>{isEdit ? 'Edit Item' : 'Create New Item'}</h2>

            <form
                onSubmit={handleSubmit}
                style={{
                    display: 'grid',
                    gap: '14px',
                    padding: '20px',
                    border: '1px solid #e2e8f0',
                    borderRadius: '8px',
                    backgroundColor: '#ffffff',
                }}
            >
                <div>
                    <label style={{ display: 'block', marginBottom: '6px', fontWeight: '600' }}>
                        Title *
                    </label>
                    <input
                        type="text"
                        value={title}
                        onChange={(e) => {
                            setTitle(e.target.value);
                            setError('');
                        }}
                        placeholder="Enter item title"
                        style={{ width: '100%', padding: '10px', borderRadius: '6px', border: '1px solid #cbd5e1', boxSizing: 'border-box' }}
                    />
                </div>

                <div>
                    <label style={{ display: 'block', marginBottom: '6px', fontWeight: '600' }}>
                        Category
                    </label>
                    <input
                        type="text"
                        value={category}
                        onChange={(e) => setCategory(e.target.value)}
                        placeholder="e.g. Work, Study, Fitness"
                        style={{ width: '100%', padding: '10px', borderRadius: '6px', border: '1px solid #cbd5e1', boxSizing: 'border-box' }}
                    />
                </div>

                <div>
                    <label style={{ display: 'block', marginBottom: '6px', fontWeight: '600' }}>
                        Status
                    </label>
                    <select
                        value={status}
                        onChange={(e) => setStatus(e.target.value)}
                        style={{ width: '100%', padding: '10px', borderRadius: '6px', border: '1px solid #cbd5e1', boxSizing: 'border-box' }}
                    >
                        <option value="Active">Active</option>
                        <option value="Pending">Pending</option>
                        <option value="Completed">Completed</option>
                    </select>
                </div>

                {error && <p style={{ color: '#dc2626', margin: 0 }}>{error}</p>}

                <div style={{ display: 'flex', gap: '10px', marginTop: '6px' }}>
                    <button
                        type="submit"
                        style={{
                            padding: '10px 16px',
                            backgroundColor: '#2563eb',
                            color: '#fff',
                            border: 'none',
                            borderRadius: '6px',
                            fontWeight: '600',
                            cursor: 'pointer',
                        }}
                    >
                        {isEdit ? 'Save Changes' : 'Create Item'}
                    </button>
                    <Link
                        to="/"
                        style={{
                            padding: '10px 14px',
                            border: '1px solid #cbd5e1',
                            borderRadius: '6px',
                            textDecoration: 'none',
                            color: '#334155',
                        }}
                    >
                        Cancel
                    </Link>
                </div>
            </form>
        </div>
    );
}