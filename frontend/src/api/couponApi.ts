import api from './axios';

export const couponApi = {
  getCoupons: (params?: Record<string, any>) =>
    api.get('/coupons', { params }),

  getCoupon: (id: string) =>
    api.get(`/coupons/${id}`),

  createCoupon: (data: any) =>
    api.post('/coupons', data),

  updateCoupon: (id: string, data: any) =>
    api.put(`/coupons/${id}`, data),

  deleteCoupon: (id: string) =>
    api.delete(`/coupons/${id}`),

  validateCoupon: (data: { code: string; courseId: string; originalPrice: number }) =>
    api.post('/coupons/validate', data),
};
