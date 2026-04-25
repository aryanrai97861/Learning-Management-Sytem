import api from './axios';

export const authApi = {
  register: (data: { name: string; email: string; password: string; role?: string }) =>
    api.post('/auth/register', data),

  login: (data: { email: string; password: string }) =>
    api.post('/auth/login', data),

  getMe: () => api.get('/auth/me'),

  forgotPassword: (data: { email: string }) =>
    api.post('/auth/forgotpassword', data),

  resetPassword: (data: { email: string; otp: string; newPassword: string }) =>
    api.post('/auth/resetpassword', data),
};
