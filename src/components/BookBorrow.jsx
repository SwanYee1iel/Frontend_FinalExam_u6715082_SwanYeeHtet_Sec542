import { useState, useEffect } from "react";
import { useUser } from "../contexts/UserProvider";

export default function BookBorrow() {
  const { user } = useUser();
  const [bookId, setBookId] = useState("");
  const [targetDate, setTargetDate] = useState("");
  const [message, setMessage] = useState("");
  const [requests, setRequests] = useState([]);

  const fetchRequests = async () => {
    try {
      const res = await fetch(`${import.meta.env.VITE_API_URL}/api/borrow`, {
        credentials: 'include'
      });
      if (res.ok) {
        setRequests(await res.json());
      }
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    fetchRequests();
  }, []);

  const handleBorrow = async (e) => {
    e.preventDefault();

    try {
      const response = await fetch(
        `${import.meta.env.VITE_API_URL}/api/borrow`,
        {
          method: "POST",
          credentials: "include",
          headers: {
            "Content-Type": "application/json"
          },
          body: JSON.stringify({
            bookId: bookId,
            targetDate: targetDate
          })
        }
      );

      const data = await response.json();

      if (response.ok) {
        setMessage("Book request submitted successfully!");
        setBookId("");
        setTargetDate("");
        fetchRequests();
      } else {
        setMessage(data.message || "Request failed");
      }
    } catch (error) {
      setMessage("Server error");
    }
  };

  const handleUpdateStatus = async (id, newStatus) => {
    try {
      const res = await fetch(`${import.meta.env.VITE_API_URL}/api/borrow`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json'
        },
        credentials: 'include',
        body: JSON.stringify({ id, status: newStatus })
      });
      if (res.ok) {
        fetchRequests();
      } else {
        alert('Failed to update status');
      }
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div style={{ padding: '20px' }}>
      <h2>Borrow Requests</h2>

      {user.role === 'USER' && (
        <form onSubmit={handleBorrow} className="card" style={{ marginBottom: '30px', maxWidth: '600px' }}>
          <h3 style={{ margin: '0 0 20px 0' }}>New Borrow Request</h3>
          <div style={{ display: 'flex', gap: '15px', flexWrap: 'wrap' }}>
            <div style={{ flex: '1', minWidth: '200px' }}>
              <label style={{ display: 'block', marginBottom: '8px', fontSize: '14px', fontWeight: '500' }}>Book Title or ID</label>
              <input
                type="text"
                placeholder="Enter title..."
                value={bookId}
                onChange={(e) => setBookId(e.target.value)}
                required
                style={{ width: '100%', boxSizing: 'border-box' }}
              />
            </div>

            <div style={{ flex: '1', minWidth: '200px' }}>
              <label style={{ display: 'block', marginBottom: '8px', fontSize: '14px', fontWeight: '500' }}>Target Date</label>
              <input
                type="date"
                value={targetDate}
                onChange={(e) => setTargetDate(e.target.value)}
                required
                style={{ width: '100%', boxSizing: 'border-box' }}
              />
            </div>

            <div style={{ display: 'flex', alignItems: 'flex-end', marginLeft: 'auto' }}>
              <button type="submit" style={{ whiteSpace: 'nowrap', padding: '12px 24px' }}>Submit Request</button>
            </div>
          </div>
          {message && (
            <div style={{
              marginTop: '15px',
              padding: '10px 15px',
              borderRadius: '6px',
              fontSize: '14px',
              backgroundColor: message === "Book request submitted successfully!" ? '#dcfce7' : '#fee2e2',
              color: message === "Book request submitted successfully!" ? '#166534' : '#991b1b',
              border: `1px solid ${message === "Book request submitted successfully!" ? '#bbf7d0' : '#fecaca'}`
            }}>
              {message}
            </div>
          )}
        </form>
      )}

      <table border="1" cellPadding="8" style={{ width: '100%', borderCollapse: 'collapse' }}>
        <thead>
          <tr>
            <th>Request ID</th>
            <th>Book ID</th>
            {user.role === 'ADMIN' && <th>User ID</th>}
            <th>Created At</th>
            <th>Target Date</th>
            <th>Status</th>
            <th>Actions</th>
          </tr>
        </thead>
        <tbody>
          {requests.map(req => (
            <tr key={req._id}>
              <td>{req._id}</td>
              <td>{req.bookId}</td>
              {user.role === 'ADMIN' && <td>{req.userId}</td>}
              <td>{new Date(req.createdAt).toLocaleDateString()}</td>
              <td>{req.targetDate}</td>
              <td>
                <span className={`status-badge ${req.status === 'INIT' ? 'status-init' : req.status === 'ACCEPTED' ? 'status-accepted' : 'status-deleted'}`}>
                  {req.status}
                </span>
              </td>
              <td>
                {user.role === 'USER' && req.status === 'INIT' && (
                  <button className="danger" onClick={() => handleUpdateStatus(req._id, 'CANCEL-USER')}>Cancel</button>
                )}
                {user.role === 'ADMIN' && req.status === 'INIT' && (
                  <select value={req.status} onChange={(e) => handleUpdateStatus(req._id, e.target.value)} style={{ padding: '6px 12px' }}>
                    <option value="INIT">INIT</option>
                    <option value="ACCEPTED">ACCEPTED</option>
                    <option value="CLOSE-NO-AVAILABLE-BOOK">CLOSE-NO-AVAILABLE-BOOK</option>
                    <option value="CANCEL-ADMIN">CANCEL-ADMIN</option>
                  </select>
                )}
              </td>
            </tr>
          ))}
          {requests.length === 0 && (
            <tr><td colSpan={user.role === 'ADMIN' ? 7 : 6} style={{ textAlign: 'center' }}>No requests found</td></tr>
          )}
        </tbody>
      </table>
    </div>
  );
}
