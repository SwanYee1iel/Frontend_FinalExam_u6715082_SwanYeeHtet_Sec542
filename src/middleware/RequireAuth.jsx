import { useUser } from '../contexts/UserProvider';
import { Navigate } from 'react-router-dom';

export default function RequireAuth({ children, role }) {
  const { user } = useUser();
  if (!user.isLoggedIn) {
    return <Navigate to="/login" replace />;
  }
  if (role && user.role !== role && user.role !== 'ADMIN') {
    return <div>Unauthorized: {role} required</div>;
  }
  return children;
}