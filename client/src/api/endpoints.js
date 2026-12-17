import api from './index';

export const authApi = {
  me: () => api.get('/auth/me'),
  login: (payload) => api.post('/auth/login', payload),
  register: (payload) => api.post('/auth/register', payload),
  verifyEmail: (payload) => api.post('/auth/verify-email', payload),
  resendOtp: (payload) => api.post('/auth/resend-otp', payload),
  forgotPassword: (email) => api.post('/auth/forgot-password', { email }),
  resetPassword: (payload) => api.post('/auth/reset-password', payload),
  logout: () => api.post('/auth/logout'),
  changePassword: (payload) => api.put('/auth/password', payload),
};

export const userApi = {
  me: () => api.get('/users/me'),
  updateMe: (payload) => api.put('/users/me', payload),
  updatePreferences: (payload) => api.put('/users/me/preferences', payload),
  updatePrivacy: (payload) => api.put('/users/me/privacy', payload),
  uploadAvatar: (formData) => api.post('/users/me/avatar', formData),
  publicProfile: (id) => api.get(`/users/${id}/public`),
  follow: (id) => api.post(`/users/${id}/follow`),
  unfollow: (id) => api.delete(`/users/${id}/follow`),
  search: (q) => api.get('/users/search', { params: { q } }),
  suggested: () => api.get('/users/suggested'),
  exportData: () => api.get('/users/me/export'),
  deleteAccount: (password) => api.delete('/users/me', { data: { password } }),
};

export const workoutApi = {
  list: (params) => api.get('/workouts', { params }),
  meta: () => api.get('/workouts/meta'),
  get: (id) => api.get(`/workouts/${id}`),
  create: (payload) => api.post('/workouts', payload),
  update: (id, payload) => api.put(`/workouts/${id}`, payload),
  toggleFavorite: (id) => api.patch(`/workouts/${id}/favorite`),
  remove: (id) => api.delete(`/workouts/${id}`),
};

export const nutritionApi = {
  day: (date) => api.get('/nutrition', { params: { date } }),
  range: (params) => api.get('/nutrition/range', { params }),
  presets: () => api.get('/nutrition/presets'),
  create: (payload) => api.post('/nutrition', payload),
  update: (id, payload) => api.put(`/nutrition/${id}`, payload),
  remove: (id) => api.delete(`/nutrition/${id}`),
  setWater: (payload) => api.put('/nutrition/water', payload),
};

export const progressApi = {
  list: (params) => api.get('/progress', { params }),
  latest: () => api.get('/progress/latest'),
  create: (payload) => api.post('/progress', payload),
  update: (id, payload) => api.put(`/progress/${id}`, payload),
  remove: (id) => api.delete(`/progress/${id}`),
};

export const goalApi = {
  list: (params) => api.get('/goals', { params }),
  create: (payload) => api.post('/goals', payload),
  update: (id, payload) => api.put(`/goals/${id}`, payload),
  setStatus: (id, status) => api.patch(`/goals/${id}/status`, { status }),
  remove: (id) => api.delete(`/goals/${id}`),
};

export const dashboardApi = {
  get: () => api.get('/dashboard'),
};

export const aiApi = {
  status: () => api.get('/ai/status'),
  chat: (payload) => api.post('/ai/chat', payload, { timeout: 45000 }),
};

export const analyticsApi = {
  workouts: (range) => api.get('/analytics/workouts', { params: { range } }),
  nutrition: (range) => api.get('/analytics/nutrition', { params: { range } }),
  progress: (range) => api.get('/analytics/progress', { params: { range } }),
};

export const searchApi = {
  global: (q, type = 'all') => api.get('/search', { params: { q, type } }),
};

export const notificationApi = {
  list: (params) => api.get('/notifications', { params }),
  markRead: (id) => api.patch(`/notifications/${id}/read`),
  markAllRead: () => api.patch('/notifications/read-all'),
  remove: (id) => api.delete(`/notifications/${id}`),
};

export const reminderApi = {
  list: () => api.get('/reminders'),
  create: (payload) => api.post('/reminders', payload),
  update: (id, payload) => api.put(`/reminders/${id}`, payload),
  toggle: (id) => api.patch(`/reminders/${id}/toggle`),
  remove: (id) => api.delete(`/reminders/${id}`),
};

export const reportApi = {
  summary: (params) => api.get('/reports/summary', { params }),
  exportCsv: (params) => api.get('/reports/export', { params, responseType: 'blob' }),
};

export const communityApi = {
  list: (params) => api.get('/community/posts', { params }),
  get: (id) => api.get(`/community/posts/${id}`),
  create: (payload) => api.post('/community/posts', payload),
  toggleLike: (id) => api.post(`/community/posts/${id}/like`),
  addReply: (id, body) => api.post(`/community/posts/${id}/replies`, { body }),
  remove: (id) => api.delete(`/community/posts/${id}`),
  removeReply: (postId, replyId) => api.delete(`/community/posts/${postId}/replies/${replyId}`),
};

export const feedbackApi = {
  create: (payload) => api.post('/feedback', payload),
  mine: () => api.get('/feedback/mine'),
  adminList: (params) => api.get('/feedback', { params }),
  setStatus: (id, status) => api.patch(`/feedback/${id}/status`, { status }),
  reply: (id, message) => api.post(`/feedback/${id}/replies`, { message }),
};

export const adminApi = {
  stats: () => api.get('/admin/stats'),
};
