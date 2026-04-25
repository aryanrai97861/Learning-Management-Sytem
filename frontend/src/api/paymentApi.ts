import api from './axios';

export const paymentApi = {
  checkout: (data: { courseId: string; couponCode?: string }) =>
    api.post('/payments/checkout', data),

  verifyPayment: (data: {
    razorpay_order_id: string;
    razorpay_payment_id: string;
    razorpay_signature: string;
  }) => api.post('/payments/verify', data),

  getMyPayments: () =>
    api.get('/payments/my'),

  getAllPayments: (params?: Record<string, any>) =>
    api.get('/payments', { params }),

  processRefund: (id: string, reason?: string) =>
    api.post(`/payments/${id}/refund`, { reason }),

  getRazorpayKey: () =>
    api.get('/payments/razorpay-key'),
};
