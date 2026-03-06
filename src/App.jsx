import { useEffect, useState } from 'react';
import './App.css';
import { Route, Routes, Link, useNavigate } from 'react-router-dom';
import RequireAuth from './middleware/RequireAuth';
import Login from './components/Login';
import Logout from './components/Logout';
import Books from './components/Books';
import { BookDetail } from './components/BookDetail';
import BookBorrow from './components/BookBorrow';
import { useUser } from './contexts/UserProvider';

function Navigation() {
  const { user, logout } = useUser();
  const navigate = useNavigate();

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  if (!user.isLoggedIn) return null;

  return (
    <nav style={{ padding: '10px', background: '#eee', marginBottom: '20px', display: 'flex', gap: '10px' }}>
      <Link to="/books">Books</Link>
      <Link to="/borrow">Borrow Requests</Link>
      <span style={{ marginLeft: 'auto' }}>Welcome, {user.email} ({user.role})</span>
      <button onClick={handleLogout}>Logout</button>
    </nav>
  );
}

function App() {
  return (
    <>
      <Navigation />
      <Routes>
        <Route path='/' element={<RequireAuth><Books /></RequireAuth>} />
        <Route path='/login' element={<Login />} />
        <Route path='/logout' element={<RequireAuth><Logout /></RequireAuth>} />
        <Route path='/books' element={<RequireAuth><Books /></RequireAuth>} />
        <Route path='/books/:id' element={<RequireAuth><BookDetail /></RequireAuth>} />
        <Route path='/borrow' element={<RequireAuth><BookBorrow /></RequireAuth>} />
      </Routes>
    </>
  );
}

export default App;
