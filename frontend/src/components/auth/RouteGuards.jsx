import { Navigate, Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import Button from '../ui/Button';

const homeForRole = (role) => (role === 'ADMIN' ? '/admin/scholarships' : '/dashboard');

/**
 * RequireAuth — redirects unauthenticated users to /login.
 */
export const RequireAuth = ({ children }) => {
  const { isAuthenticated } = useAuth();
  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }
  return children;
};

/**
 * RequireAdmin — redirects unauthenticated users to /login and
 * non-admin users to an access-denied screen.
 */
export const RequireAdmin = ({ children }) => {
  const { isAuthenticated, isAdmin } = useAuth();
  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }
  if (!isAdmin) {
    return (
      <div className="app-container" style={{ paddingTop: 'var(--space-10, 40px)' }}>
        <div className="card" style={{ maxWidth: '480px', margin: '0 auto', textAlign: 'center' }}>
          <h1 className="text-h2 font-semibold text-text-primary mb-2">Access denied</h1>
          <p className="text-body text-text-secondary mb-4">
            This area requires administrator privileges.
          </p>
          <Link to="/dashboard">
            <Button variant="primary">Back to dashboard</Button>
          </Link>
        </div>
      </div>
    );
  }
  return children;
};

/**
 * RequireGuest — redirects already-authenticated users away from
 * auth pages (login/register/reset) to their role's home page.
 */
export const RequireGuest = ({ children }) => {
  const { isAuthenticated, role } = useAuth();
  if (isAuthenticated) {
    return <Navigate to={homeForRole(role)} replace />;
  }
  return children;
};

export default RequireAuth;
