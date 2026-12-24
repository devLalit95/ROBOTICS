export const ADMIN_HOME = '/admin/dashboard';
export const STUDENT_HOME = '/dashboard';

export const homeForRole = (role) => (role === 'ADMIN' ? ADMIN_HOME : STUDENT_HOME);
