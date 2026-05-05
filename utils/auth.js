export const requireAuth = () => {
  if (typeof window === 'undefined') return false;

  const token = document.cookie
    .split('; ')
    .find(row => row.startsWith('nf_jwt='));

  if (!token) {
    window.location.href = '/login.html';
    return false;
  }
  return true;
};

export const initAuthCheck = () => {
  const path = window.location.pathname;
  if (path.startsWith('/dashboard') || path.startsWith('/admin')) {
    requireAuth();
  }
};
