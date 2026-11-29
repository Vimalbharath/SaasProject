import { Link, useNavigate, useParams } from 'react-router-dom';
import { getItemById, deleteItem } from '../data/itemsStore';

export default function ItemDetailPage() {
    const { id } = useParams();
    const navigate = useNavigate();
    const item = getItemById(id);

    if (!item) {
        return (
            <div style={{ maxWidth: '600px', margin: '28px auto', padding: '0 16px' }}>
                <h2>Item not found</h2>
                <Link to="/">← Back to Items</Link>
            </div>
        );
    }

    const handleDelete = () => {
        deleteItem(item.id);
        navigate('/');
    };

    return (
        <div style={{ maxWidth: '600px', margin: '28px auto', padding: '0 16px' }}>
            <div
                style={{
                    padding: '20px',
                    border: '1px solid #e2e8f0',
                    borderRadius: '8px',
                    backgroundColor: '#ffffff',
                }}
            >
                <h2 style={{ marginTop: 0 }}>{item.title}</h2>
                <p><strong>ID:</strong> {item.id}</p>
                <p><strong>Category:</strong> {item.category}</p>
                <p><strong>Status:</strong> {item.status}</p>

                <div style={{ display: 'flex', gap: '10px', marginTop: '20px' }}>
                    <Link
                        to={`/items/${item.id}/edit`}
                        style={{
                            padding: '8px 14px',
                            backgroundColor: '#2563eb',
                            color: '#fff',
                            textDecoration: 'none',
                            borderRadius: '6px',
                        }}
                    >
                        Edit
                    </Link>
                    <button
                        type="button"
                        onClick={handleDelete}
                        style={{
                            padding: '8px 14px',
                            backgroundColor: '#dc2626',
                            color: '#fff',
                            border: 'none',
                            borderRadius: '6px',
                            cursor: 'pointer',
                        }}
                    >
                        Delete
                    </button>
                    <Link
                        to="/"
                        style={{
                            padding: '8px 14px',
                            border: '1px solid #cbd5e1',
                            color: '#334155',
                            textDecoration: 'none',
                            borderRadius: '6px',
                        }}
                    >
                        Back
                    </Link>
                </div>
            </div>
        </div>
    );
}