import api from './axios';

export const courseApi = {
  getCourses: (params?: Record<string, any>) =>
    api.get('/courses', { params }),

  getAllCoursesAdmin: (params?: Record<string, any>) =>
    api.get('/courses/admin/all', { params }),

  getCourse: (id: string) =>
    api.get(`/courses/${id}`),

  createCourse: (data: any) =>
    api.post('/courses', data),

  updateCourse: (id: string, data: any) =>
    api.put(`/courses/${id}`, data),

  deleteCourse: (id: string) =>
    api.delete(`/courses/${id}`),

  getEnrolledCourses: () =>
    api.get('/courses/enrolled/my'),

  checkEnrollment: (courseId: string) =>
    api.get(`/courses/${courseId}/enrollment-status`),
};
