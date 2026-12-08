// File: api.js
// Purpose: Centralized HTTP client for communicating with the Campus Placement backend API.
// Important functionality:
//   - Manages JWT token persistence in localStorage (getToken, setToken, clearToken).
//   - Automatically attaches the stored Bearer token to outgoing requests in the Authorization header.
//   - Parses JSON responses and throws descriptive errors for failed requests.

const API_URL = "http://localhost:5000/api";

export const getToken = () => localStorage.getItem("token");

export const setToken = (token) => {
  if (token) {
    localStorage.setItem("token", token);
  }
};

export const clearToken = () => {
  localStorage.removeItem("token");
};

export async function apiRequest(endpoint, options = {}) {
  const token = getToken();

  const headers = {
    ...(options.body instanceof FormData
      ? {}
      : { "Content-Type": "application/json" }),
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...options.headers
  };

  const response = await fetch(`${API_URL}${endpoint}`, {
    ...options,
    headers
  });

  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    const error = new Error(data.message || "API request failed");
    error.status = response.status;
    throw error;
  }

  return data;
}
