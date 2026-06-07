import api from './axios';

export const authService = {
  register:        (d)  => api.post('/auth/register', d),
  login:           (d)  => api.post('/auth/login', d),
  logout:          ()   => api.post('/auth/logout'),
  refresh:         ()   => api.post('/auth/refresh'),
  getMe:           ()   => api.get('/auth/me'),
  updateMe:        (d)  => api.put('/auth/me', d),
  uploadAvatar:    (fd) => api.put('/auth/avatar', fd, {
    headers: { 'Content-Type': 'multipart/form-data' },
  }),
  changePassword:  (d)  => api.put('/auth/change-password', d),
  forgotPassword:  (d)  => api.post('/auth/forgot-password', d),
  resetPassword:   (token, d) => api.post(`/auth/reset-password/${token}`, d),
};
