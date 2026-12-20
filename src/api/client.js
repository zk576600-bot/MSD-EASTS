import { Platform } from 'react-native';

// In production web builds, set EXPO_PUBLIC_API_URL (e.g. https://msd-eats-api.onrender.com).
// For local testing on a physical phone, set EXPO_PUBLIC_API_URL to http://<laptop-wifi-ip>:5000.
const envUrl = (process.env.EXPO_PUBLIC_API_URL || '').trim().replace(/\/+$/, '');

export const BASE_URL =
  envUrl || (Platform.OS === 'web' ? 'http://localhost:5000' : 'http://10.0.2.2:5000');

let authToken = null;

export function setAuthToken(token) {
  authToken = token || null;
}

export function getAuthToken() {
  return authToken;
}

/**
 * Sends a JSON request to the Express backend, attaches the Bearer token if present,
 * and throws an Error with the server's message when the response is not ok.
 */
export async function apiRequest(path, { method = 'GET', body, token } = {}) {
  const headers = { 'Content-Type': 'application/json' };
  const activeToken = token ?? authToken;
  if (activeToken) {
    headers.Authorization = `Bearer ${activeToken}`;
  }

  const res = await fetch(`${BASE_URL}${path}`, {
    method,
    headers,
    body: body !== undefined ? JSON.stringify(body) : undefined,
  });

  const text = await res.text();
  let data = null;
  try {
    data = text ? JSON.parse(text) : null;
  } catch {
    data = { message: text };
  }

  if (!res.ok) {
    throw new Error(data?.message || `Request failed (${res.status})`);
  }
  return data;
}
