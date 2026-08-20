const API_BASE = typeof window !== 'undefined' && window.location.hostname
  ? `http://${window.location.hostname}:5000/api`
  : 'http://localhost:5000/api';

/**
 * ApiService — Base HTTP client class.
 * Wraps fetch() with automatic JSON parsing and JWT header injection.
 */
class ApiService {
  constructor(baseUrl = API_BASE) {
    this.baseUrl = baseUrl;
  }

  /**
   * Get the stored JWT token from localStorage.
   * @returns {string|null}
   */
  getToken() {
    return localStorage.getItem('token');
  }

  /**
   * Build request headers, automatically injecting Authorization if a token exists.
   * @returns {Object}
   */
  _getHeaders() {
    const headers = { 'Content-Type': 'application/json' };
    const token = this.getToken();
    if (token) {
      headers['Authorization'] = `Bearer ${token}`;
    }
    return headers;
  }

  /**
   * Perform a GET request.
   * @param {string} endpoint - API endpoint (e.g., '/auth/me').
   * @returns {Promise<Object>}
   */
  async get(endpoint) {
    const response = await fetch(`${this.baseUrl}${endpoint}`, {
      method: 'GET',
      headers: this._getHeaders(),
    });
    return this._handleResponse(response);
  }

  /**
   * Perform a POST request.
   * @param {string} endpoint - API endpoint.
   * @param {Object} body - Request body payload.
   * @returns {Promise<Object>}
   */
  async post(endpoint, body) {
    const response = await fetch(`${this.baseUrl}${endpoint}`, {
      method: 'POST',
      headers: this._getHeaders(),
      body: JSON.stringify(body),
    });
    return this._handleResponse(response);
  }

  /**
   * Handle the HTTP response — parse JSON and throw on error.
   * @param {Response} response
   * @returns {Promise<Object>}
   * @private
   */
  async _handleResponse(response) {
    const data = await response.json();
    if (!response.ok) {
      throw new Error(data.message || data.errors?.[0] || 'Something went wrong.');
    }
    return data;
  }
}

export default ApiService;
