import { create, isAxiosError } from 'axios';

const NETWORK_ERROR = 'Could not reach the server. Try again.';

// Kept in memory so every request doesn't have to read Secure Store
let token: string | null = null;

export const setApiToken = (newToken: string | null) => {
  token = newToken;
};

export const api = create({ baseURL: process.env.EXPO_PUBLIC_API_URL, timeout: 15000 });

api.interceptors.request.use((config) => {
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

export const getStatus = (error: unknown) =>
  isAxiosError(error) ? error.response?.status : undefined;

// NestJS errors look like { message: string | string[] }
export const getErrorMessage = (error: unknown) => {
  if (!isAxiosError(error) || !error.response) return NETWORK_ERROR;
  const message: unknown = error.response.data?.message;
  if (Array.isArray(message)) return message.join(', ');
  return typeof message === 'string' ? message : NETWORK_ERROR;
};
