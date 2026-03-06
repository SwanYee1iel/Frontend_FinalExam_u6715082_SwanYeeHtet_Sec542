import { useState, useEffect } from 'react';
import { useUser } from '../contexts/UserProvider';
import { Link } from 'react-router-dom';

export default function Books() {
  const { user } = useUser();
  const [books, setBooks] = useState([]);
  const [titleFilter, setTitleFilter] = useState('');
  const [authorFilter, setAuthorFilter] = useState('');

  // Create state
  const [newTitle, setNewTitle] = useState('');
  const [newAuthor, setNewAuthor] = useState('');
  const [newQuantity, setNewQuantity] = useState(1);
  const [newLocation, setNewLocation] = useState('');

  const fetchBooks = async () => {
    try {
      const query = new URLSearchParams();
      if (titleFilter) query.append('title', titleFilter);
      if (authorFilter) query.append('author', authorFilter);

      const res = await fetch(`${import.meta.env.VITE_API_URL}/api/books?${query.toString()}`, {
        credentials: 'include'
      });
      if (res.ok) {
        const data = await res.json();
        setBooks(data);
      }
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    fetchBooks();
  }, [titleFilter, authorFilter]); // Re-fetch on filter change or manual refresh

  const handleCreate = async (e) => {
    e.preventDefault();
    if (user.role !== 'ADMIN') return;

    try {
      const res = await fetch(`${import.meta.env.VITE_API_URL}/api/books`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({
          title: newTitle,
          author: newAuthor,
          quantity: newQuantity,
          location: newLocation
        })
      });
      if (res.ok) {
        setNewTitle('');
        setNewAuthor('');
        setNewQuantity(1);
        setNewLocation('');
        fetchBooks();
      } else {
        const errData = await res.json().catch(() => ({}));
        alert(`Failed to create book: ${res.status} ${errData.message || res.statusText}`);
      }
    } catch (err) {
      console.error("Create error", err);
    }
  };

  const handleDelete = async (id) => {
    if (user.role !== 'ADMIN') return;
    if (!confirm('Are you sure you want to soft delete this book?')) return;

    try {
      const res = await fetch(`${import.meta.env.VITE_API_URL}/api/books/${id}`, {
        method: 'DELETE',
        credentials: 'include'
      });
      if (res.ok) {
        fetchBooks();
      } else {
        const errData = await res.json().catch(() => ({}));
        alert(`Failed to delete book: ${res.status} ${errData.message || res.statusText}`);
      }
    } catch (err) {
      console.error("Delete error", err);
    }
  };

  return (
    <div style={{ padding: '20px' }}>
      <h1>Books Management</h1>

      <div style={{
        marginBottom: '20px',
        padding: '20px',
        background: '#ffffff',
        borderRadius: '8px',
        boxShadow: '0 4px 6px rgba(0,0,0,0.05)',
        border: '1px solid #e0e0e0',
        display: 'flex',
        flexDirection: 'column',
        gap: '15px'
      }}>
        <h3 style={{ margin: 0, color: '#333' }}>Filter Books</h3>
        <div style={{ display: 'flex', gap: '15px', flexWrap: 'wrap' }}>
          <div style={{ flex: '1', minWidth: '200px' }}>
            <label style={{ display: 'block', marginBottom: '5px', fontSize: '14px', color: '#666' }}>Title</label>
            <input
              type="text"
              placeholder="Search by title..."
              value={titleFilter}
              onChange={e => setTitleFilter(e.target.value)}
              style={{ width: '100%', padding: '10px', borderRadius: '4px', border: '1px solid #ccc', boxSizing: 'border-box' }}
            />
          </div>
          <div style={{ flex: '1', minWidth: '200px' }}>
            <label style={{ display: 'block', marginBottom: '5px', fontSize: '14px', color: '#666' }}>Author</label>
            <input
              type="text"
              placeholder="Search by author..."
              value={authorFilter}
              onChange={e => setAuthorFilter(e.target.value)}
              style={{ width: '100%', padding: '10px', borderRadius: '4px', border: '1px solid #ccc', boxSizing: 'border-box' }}
            />
          </div>
          <div style={{ display: 'flex', alignItems: 'flex-end' }}>
            <button
              onClick={() => { setTitleFilter(''); setAuthorFilter(''); }}
              style={{ padding: '10px 20px', backgroundColor: '#f44336', color: 'white', border: 'none', borderRadius: '4px', cursor: 'pointer' }}
            >
              Clear Filters
            </button>
          </div>
        </div>
      </div>

      {user.role === 'ADMIN' && (
        <form onSubmit={handleCreate} className="card" style={{ marginBottom: '20px' }}>
          <h3 style={{ margin: '0 0 15px 0' }}>Create New Book</h3>
          <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
            <input type="text" placeholder="Title" required value={newTitle} onChange={e => setNewTitle(e.target.value)} style={{ flex: '1', minWidth: '150px' }} />
            <input type="text" placeholder="Author" required value={newAuthor} onChange={e => setNewAuthor(e.target.value)} style={{ flex: '1', minWidth: '150px' }} />
            <input type="number" placeholder="Quantity" min="1" required value={newQuantity} onChange={e => setNewQuantity(parseInt(e.target.value))} style={{ width: '100px' }} />
            <input type="text" placeholder="Location" required value={newLocation} onChange={e => setNewLocation(e.target.value)} style={{ flex: '1', minWidth: '150px' }} />
            <button type="submit" style={{ whiteSpace: 'nowrap' }}>Create Book</button>
          </div>
        </form>
      )}

      <table border="1" cellPadding="8" style={{ width: '100%', borderCollapse: 'collapse' }}>
        <thead>
          <tr>
            <th>Title</th>
            <th>Author</th>
            <th>Quantity</th>
            <th>Location</th>
            <th>Status</th>
            <th>Actions</th>
          </tr>
        </thead>
        <tbody>
          {books.map(book => (
            <tr key={book._id} style={{ opacity: book.status === 'DELETED' ? 0.5 : 1 }}>
              <td>{book.title}</td>
              <td>{book.author}</td>
              <td>{book.quantity}</td>
              <td>{book.location}</td>
              <td>
                <span className={`status-badge status-${book.status.toLowerCase()}`}>
                  {book.status}
                </span>
              </td>
              <td>
                <Link to={`/books/${book._id}`}>
                  {user.role === 'ADMIN' ? 'Edit/View' : 'View'}
                </Link>
                {user.role === 'ADMIN' && book.status !== 'DELETED' && (
                  <button className="danger" onClick={() => handleDelete(book._id)} style={{ marginLeft: '10px' }}>Delete</button>
                )}
              </td>
            </tr>
          ))}
          {books.length === 0 && (
            <tr><td colSpan="6" style={{ textAlign: 'center' }}>No books found</td></tr>
          )}
        </tbody>
      </table>
    </div>
  );
}