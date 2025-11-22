import axios from 'axios';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

const api = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Add auth token to requests
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Auth endpoints
export const authAPI = {
  register: (data: {
    name: string;
    email: string;
    password: string;
    zodiacSign?: string;
    birthDate?: string;
  }) => api.post('/auth/register', data),

  login: (data: { email: string; password: string }) =>
    api.post('/auth/login', data),
};

// Fortune telling endpoints
export const fortuneAPI = {
  tarot: (data: { spreadType: string; question?: string }) =>
    api.post('/fortune/tarot', data),

  horoscope: (data: { zodiacSign: string; period?: string }) =>
    api.post('/fortune/horoscope', data),

  magic8ball: (data: { question: string }) =>
    api.post('/fortune/magic8ball', data),

  fortuneCookie: () => api.post('/fortune/fortunecookie'),

  numerology: (data: { birthDate: string }) =>
    api.post('/fortune/numerology', data),
};

// User endpoints
export const userAPI = {
  getProfile: () => api.get('/user/profile'),

  updateProfile: (data: {
    name?: string;
    zodiacSign?: string;
    birthDate?: string;
  }) => api.put('/user/profile', data),

  getReadings: (params?: { type?: string; limit?: number; page?: number }) =>
    api.get('/user/readings', { params }),

  getFavorites: () => api.get('/user/favorites'),

  toggleFavorite: (readingId: string) =>
    api.patch(`/user/readings/${readingId}/favorite`),

  deleteReading: (readingId: string) =>
    api.delete(`/user/readings/${readingId}`),
};

export default api;

