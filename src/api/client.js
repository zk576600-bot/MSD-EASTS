import Constants from 'expo-constants';
import { Platform } from 'react-native';

// Production Netlify builds bake EXPO_PUBLIC_API_URL from Netlify Environment Variables
// (e.g. https://msd-eats-api.onrender.com).
// Local web falls back to http://localhost:5000; Expo Go on LAN auto-uses your laptop IP; Emulator uses 10.0.2.2:5000.
const envUrl = (process.env.EXPO_PUBLIC_API_URL || '').trim().replace(/\/+$/, '');
const rawHostUri =
  Constants.expoConfig?.hostUri ||
  Constants.manifest2?.extra?.expoGo?.debuggerHost ||
  '';
const lanHost = rawHostUri.split(':')[0];
const nativeFallback =
  lanHost && lanHost !== 'localhost' && lanHost !== '127.0.0.1'
    ? `http://${lanHost}:5000`
    : 'http://10.0.2.2:5000';

export const BASE_URL =
  envUrl || (Platform.OS === 'web' ? 'http://localhost:5000' : nativeFallback);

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
