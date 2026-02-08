// Authentication Module
class AuthManager {
  constructor() {
    this.backend = '/api';
  }

  async signup(email, password, fullName) {
    try {
      const res = await fetch(`${this.backend}/signup`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password, fullName })
      });
      const data = await res.json();
      return data;
    } catch (err) {
      // fallback to local storage if backend unreachable
      return this.localSignup(email, password, fullName);
    }
  }

  localSignup(email, password, fullName) {
    const users = JSON.parse(localStorage.getItem('kanban_users') || '[]');
    if (users.some(u => u.email === email)) return { success: false, message: 'User already exists.' };
    const user = { id: Date.now(), email, password: this.hashPassword(password), fullName, createdAt: new Date().toISOString() };
    users.push(user);
    localStorage.setItem('kanban_users', JSON.stringify(users));
    return { success: true, message: 'Signup saved locally', userId: user.id };
  }

  async login(email, password) {
    try {
      const res = await fetch(`${this.backend}/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password })
      });
      const data = await res.json();
      if (data.success) {
        sessionStorage.setItem('currentUser', JSON.stringify(data.user));
      }
      return data;
    } catch (err) {
      return this.localLogin(email, password);
    }
  }

  localLogin(email, password) {
    const users = JSON.parse(localStorage.getItem('kanban_users') || '[]');
    const user = users.find(u => u.email === email);
    if (!user) return { success: false, message: 'User not found' };
    if (user.password !== this.hashPassword(password)) return { success: false, message: 'Invalid password' };
    sessionStorage.setItem('currentUser', JSON.stringify({ id: user.id, email: user.email, fullName: user.fullName }));
    return { success: true, user: { id: user.id, email: user.email, fullName: user.fullName } };
  }

  logout() { sessionStorage.removeItem('currentUser'); }
  getCurrentUser() { const u = sessionStorage.getItem('currentUser'); return u ? JSON.parse(u) : null; }
  isLoggedIn() { return !!this.getCurrentUser(); }

  hashPassword(password) {
    let hash = 0;
    for (let i = 0; i < password.length; i++) {
      const char = password.charCodeAt(i);
      hash = ((hash << 5) - hash) + char;
      hash = hash & hash;
    }
    return Math.abs(hash).toString(36);
  }
}

const authManager = new AuthManager();
export { authManager, AuthManager };
