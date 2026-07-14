const configuredBaseUrl = import.meta.env.VITE_API_BASE_URL?.trim() || '';
const API_BASE_URL = configuredBaseUrl.replace(/\/$/, '');

export class ApiError extends Error {
  constructor(message, status = 0, data = null) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.data = data;
  }
}

function extractMessage(data, fallback) {
  if (!data) return fallback;
  if (typeof data === 'string') return data;
  return (
    data.message ||
    data.error?.message ||
    data.error ||
    data.detail ||
    fallback
  );
}

async function request(path, options = {}) {
  const response = await fetch(`${API_BASE_URL}${path}`, {
    ...options,
    headers: {
      Accept: 'application/json',
      ...(options.body ? { 'Content-Type': 'application/json' } : {}),
      ...options.headers,
    },
  });

  const rawText = await response.text();
  let data = null;

  if (rawText) {
    try {
      data = JSON.parse(rawText);
    } catch {
      data = rawText;
    }
  }

  if (!response.ok) {
    throw new ApiError(
      extractMessage(data, `Request failed with status ${response.status}`),
      response.status,
      data,
    );
  }

  return data;
}

function authHeaders(token) {
  return token ? { Authorization: `Bearer ${token}` } : {};
}

export const api = {
  getSlots(date) {
    return request(`/api/slots?date=${encodeURIComponent(date)}`);
  },

  createBooking(payload) {
    return request('/api/bookings', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  },

  getBooking(bookingId) {
    return request(`/api/bookings/${encodeURIComponent(bookingId)}`);
  },

  adminLogin(credentials) {
    return request('/api/admin/login', {
      method: 'POST',
      body: JSON.stringify(credentials),
    });
  },

  getAdminBookings(token, date = '') {
    const query = date ? `?date=${encodeURIComponent(date)}` : '';
    return request(`/api/admin/bookings${query}`, {
      headers: authHeaders(token),
    });
  },

  cancelAdminBooking(token, bookingId) {
    return request(`/api/admin/bookings/${encodeURIComponent(bookingId)}`, {
      method: 'DELETE',
      headers: authHeaders(token),
    });
  },
};
