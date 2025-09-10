import jwtDecode from 'jwt-decode';

export function login(token) {
  localStorage.setItem('token', token);
}

export function logout() {
  localStorage.removeItem('token');
}

export function getUser() {
  if (typeof window !== 'undefined') {
    const token = localStorage.getItem('token');
    if (token) {
      try {
        const decoded = jwtDecode(token);
        // Check if token is expired
        const currentTime = Date.now() / 1000;
        if (decoded.exp && decoded.exp < currentTime) {
          logout();
          return null;
        }
        return decoded;
      } catch (error) {
        console.error('Error decoding token:', error);
        logout();
        return null;
      }
    }
  }
  return null;
}

export function isAuthenticated() {
  return getUser() !== null;
}
