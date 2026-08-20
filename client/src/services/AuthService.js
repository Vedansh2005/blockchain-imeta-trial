import ApiService from './ApiService';

/**
 * AuthService — Authentication-specific API client.
 * Extends ApiService with login, signup, and session management methods.
 */
class AuthService extends ApiService {
  /**
   * Register a new user account.
   * @param {string} name
   * @param {string} email
   * @param {string} password
   * @returns {Promise<{success: boolean, data: {user: Object, token: string}}>}
   */
  async signup(name, email, password) {
    const result = await this.post('/auth/signup', { name, email, password });
    if (result.data?.token) {
      localStorage.setItem('token', result.data.token);
    }
    return result;
  }

  /**
   * Authenticate with email and password.
   * @param {string} email
   * @param {string} password
   * @returns {Promise<{success: boolean, data: {user: Object, token: string}}>}
   */
  async login(email, password) {
    const result = await this.post('/auth/login', { email, password });
    if (result.data?.token) {
      localStorage.setItem('token', result.data.token);
    }
    return result;
  }

  /**
   * Get current authenticated user's profile.
   * @returns {Promise<{success: boolean, data: {user: Object}}>}
   */
  async getMe() {
    return this.get('/auth/me');
  }

  /**
   * Clear stored token and end session.
   */
  logout() {
    localStorage.removeItem('token');
  }

  /**
   * Check if a token is stored (does not validate it).
   * @returns {boolean}
   */
  isLoggedIn() {
    return !!this.getToken();
  }
}

// Export singleton instance
export default new AuthService();
