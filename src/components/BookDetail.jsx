import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useUser } from '../contexts/UserProvider';

export function BookDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useUser();
  const [book, setBook] = useState(null);
  const [error, setError] = useState('');

  // Form state
  const [title, setTitle] = useState('');
  const [author, setAuthor] = useState('');
  const [quantity, setQuantity] = useState(1);
  const [location, setLocation] = useState('');
  const [status, setStatus] = useState('');

  useEffect(() => {
    const fetchBook = async () => {
      try {
        const res = await fetch(`${import.meta.env.VITE_API_URL}/api/books/${id}`, {
          credentials: 'include'
        });
        if (res.ok) {
          const data = await res.json();
          setBook(data);
          setTitle(data.title);
          setAuthor(data.author);
          setQuantity(data.quantity);
          setLocation(data.location);
          setStatus(data.status);
        } else {
          setError('Book not found or unauthorized');
        }
      } catch (err) {
        setError('Failed to fetch book details');
      }
    };
    fetchBook();
  }, [id]);

  const handleUpdate = async (e) => {
    e.preventDefault();
    if (user.role !== 'ADMIN') return;

    try {
      const res = await fetch(`${import.meta.env.VITE_API_URL}/api/books/${id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ title, author, quantity, location, status })
      });
      if (res.ok) {
        alert('Book updated successfully');
        navigate('/books');
      } else {
        const errData = await res.json().catch(() => ({}));
        alert(`Failed to update book: ${res.status} ${errData.message || res.statusText}`);
      }
    } catch (err) {
      alert('Error updating book');
    }
  };

  if (error) return <div style={{ color: 'red' }}>{error}</div>;
  if (!book) return <div>Loading...</div>;

  const isAdmin = user.role === 'ADMIN';

  return (
    <div style={{ padding: '20px', maxWidth: '600px', margin: '0 auto' }}>
      <button onClick={() => navigate('/books')} style={{ marginBottom: '20px', background: '#f1f5f9', color: '#333' }}>
        ← Back to Books
      </button>

      <div className="card">
        <h2 style={{ marginTop: 0, borderBottom: '1px solid #eee', paddingBottom: '15px' }}>Book Details</h2>
        <form onSubmit={handleUpdate}>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px', marginBottom: '20px' }}>
            <div>
              <label style={{ display: 'block', marginBottom: '8px', fontWeight: '500', color: '#64748b' }}>Title:</label>
              <input type="text" value={title} onChange={e => setTitle(e.target.value)} disabled={!isAdmin} required style={{ width: '100%', boxSizing: 'border-box' }} />
            </div>
            <div>
              <label style={{ display: 'block', marginBottom: '8px', fontWeight: '500', color: '#64748b' }}>Author:</label>
              <input type="text" value={author} onChange={e => setAuthor(e.target.value)} disabled={!isAdmin} required style={{ width: '100%', boxSizing: 'border-box' }} />
            </div>
            <div>
              <label style={{ display: 'block', marginBottom: '8px', fontWeight: '500', color: '#64748b' }}>Quantity:</label>
              <input type="number" value={quantity} onChange={e => setQuantity(parseInt(e.target.value))} disabled={!isAdmin} required min="0" style={{ width: '100%', boxSizing: 'border-box' }} />
            </div>
            <div>
              <label style={{ display: 'block', marginBottom: '8px', fontWeight: '500', color: '#64748b' }}>Location:</label>
              <input type="text" value={location} onChange={e => setLocation(e.target.value)} disabled={!isAdmin} required style={{ width: '100%', boxSizing: 'border-box' }} />
            </div>
            <div style={{ gridColumn: '1 / -1' }}>
              <label style={{ display: 'block', marginBottom: '8px', fontWeight: '500', color: '#64748b' }}>Status:</label>
              <select value={status} onChange={e => setStatus(e.target.value)} disabled={!isAdmin} style={{ width: '100%', boxSizing: 'border-box' }}>
                <option value="ACTIVE">ACTIVE</option>
                <option value="DELETED">DELETED</option>
              </select>
            </div>
          </div>

          {isAdmin && <button type="submit" style={{ width: '100%', padding: '12px' }}>Update Book</button>}
        </form>
      </div>
    </div>
  );
}