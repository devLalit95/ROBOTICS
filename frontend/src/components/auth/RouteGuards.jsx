import { Navigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { ADMIN_HOME, STUDENT_HOME, homeForRole } from '../../constants/roles';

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
 * RequireStudent — student portal only. Admins are redirected to the
 * admin dashboard; unauthenticated users to /login.
 */
export const RequireStudent = ({ children }) => {
  const { isAuthenticated, isAdmin } = useAuth();
  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }
  if (isAdmin) {
    return <Navigate to={ADMIN_HOME} replace />;
  }
  return children;
};

/**
 * RequireAdmin — admin portal only. Students are redirected to the
 * student dashboard; unauthenticated users to /login.
 */
export const RequireAdmin = ({ children }) => {
  const { isAuthenticated, isAdmin } = useAuth();
  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }
  if (!isAdmin) {
    return <Navigate to={STUDENT_HOME} replace />;
  }
  return children;
};

/**
 * RequireRoleHome — redirects authenticated users to their role's
 * dashboard. Used for "/" and role index routes.
 */
export const RoleHome = () => {
  const { isAuthenticated, role } = useAuth();
  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }
  return <Navigate to={homeForRole(role)} replace />;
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
