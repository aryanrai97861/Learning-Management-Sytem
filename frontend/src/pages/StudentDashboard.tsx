import React, { useEffect, useState } from 'react';
import { courseApi } from '../api/courseApi';
import { useAuth } from '../context/AuthContext';
import Loader from '../components/Loader';
import StatsCard from '../components/StatsCard';
import { IEnrollment } from '../types';

const StudentDashboard: React.FC = () => {
  const { user } = useAuth();
  const [enrollments, setEnrollments] = useState<IEnrollment[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    courseApi
      .getEnrolledCourses()
      .then((res) => setEnrollments(res.data.data))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <Loader fullPage />;

  const completed = enrollments.filter((e) => e.status === 'completed').length;
  const inProgress = enrollments.filter((e) => e.status === 'active').length;

  return (
    <div className="dashboard-page">
      <div className="container">
        <div className="page-header animate-fade-in">
          <h1>
            Welcome back,{' '}
            <span className="text-gradient">{user?.name?.split(' ')[0]}</span>
          </h1>
          <p>Track your learning progress and continue where you left off</p>
        </div>

        <div className="dashboard-stats animate-fade-in">
          <StatsCard icon="📚" value={enrollments.length} label="Enrolled Courses" color="purple" />
          <StatsCard icon="🔄" value={inProgress} label="In Progress" color="blue" />
          <StatsCard icon="✅" value={completed} label="Completed" color="green" />
        </div>

        <h2 style={{ marginBottom: 'var(--space-lg)' }}>My Courses</h2>

        {enrollments.length === 0 ? (
          <div className="empty-state">
            <div className="empty-state-icon">📚</div>
            <h3>No enrolled courses yet</h3>
            <p>Browse our catalog and start learning today!</p>
            <a href="/courses" className="btn btn-primary" style={{ marginTop: '16px' }}>
              Explore Courses
            </a>
          </div>
        ) : (
          <div className="enrolled-courses stagger-children">
            {enrollments.map((enrollment) => (
              <div className="enrollment-card" key={enrollment._id}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                  <div>
                    <span className="badge badge-primary" style={{ marginBottom: '8px' }}>
                      {enrollment.course?.category}
                    </span>
                    <h4 style={{ marginBottom: '4px' }}>{enrollment.course?.title}</h4>
                    <p style={{ fontSize: '0.82rem', color: 'var(--text-muted)' }}>
                      by{' '}
                      {typeof enrollment.course?.instructor === 'object'
                        ? enrollment.course.instructor.name
                        : 'Instructor'}
                    </p>
                  </div>
                  <span
                    className={`badge ${
                      enrollment.status === 'completed'
                        ? 'badge-success'
                        : enrollment.status === 'active'
                          ? 'badge-info'
                          : 'badge-danger'
                    }`}
                  >
                    {enrollment.status}
                  </span>
                </div>

                <div style={{ marginTop: '16px' }}>
                  <div
                    style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      fontSize: '0.82rem',
                      color: 'var(--text-muted)',
                      marginBottom: '4px',
                    }}
                  >
                    <span>Progress</span>
                    <span>{enrollment.progress}%</span>
                  </div>
                  <div className="progress-bar-container">
                    <div
                      className="progress-bar"
                      style={{ width: `${enrollment.progress}%` }}
                    />
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default StudentDashboard;
