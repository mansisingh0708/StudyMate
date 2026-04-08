import axios from 'axios';

const API_BASE_URL = 'http://127.0.0.1:8000/api/';

const api = axios.create({
  baseURL: API_BASE_URL,
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Token ${token}`;
  }
  return config;
});

export const authService = {
  login: (credentials) => api.post('login/', credentials),
  register: (userData) => api.post('register/', userData),
  logout: () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
  },
  getCurrentUser: () => JSON.parse(localStorage.getItem('user')),
  getProfile: (id) => api.get(`profile/${id}/`)
};

export const roomsService = {
  getAll: (params) => api.get('rooms/', { params }),
  getOne: (id) => api.get(`rooms/${id}/`),
  create: (data) => api.post('rooms/', data),
  join: (id) => api.post(`rooms/${id}/join/`),
  leave: (id) => api.post(`rooms/${id}/leave/`),
  delete: (id) => api.delete(`rooms/${id}/`)
};

export const messagesService = {
  getByRoom: (roomId) => api.get('messages/', { params: { room: roomId } }),
  send: (data) => api.post('messages/', data)
};

export const topicsService = {
  getAll: () => api.get('topics/')
};

export const booksService = {
  search: (query) => axios.get(`https://openlibrary.org/search.json?q=${encodeURIComponent(query)}+programming&limit=12`),
  getPopular: () => axios.get(`https://openlibrary.org/search.json?q=programming+development&limit=12`),
  getAll: () => api.get('books/'),
  buy: (bookId) => api.post('orders/', { book_id: bookId })
};
