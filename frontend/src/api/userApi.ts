import api from './axios';

export const userApi = {
  getUsers: (params?: Record<string, any>) =>
    api.get('/users', { params }),

  getUser: (id: string) =>
    api.get(`/users/${id}`),

  updateUser: (id: string, data: any) =>
    api.put(`/users/${id}`, data),

  deleteUser: (id: string) =>
    api.delete(`/users/${id}`),

  getDashboard: () =>
    api.get('/users/dashboard'),

  updateProfile: (data: any) =>
    api.put('/users/profile', data),
};
