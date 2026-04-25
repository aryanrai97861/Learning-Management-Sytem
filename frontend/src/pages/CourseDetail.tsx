import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { courseApi } from '../api/courseApi';
import { useAuth } from '../context/AuthContext';
import Loader from '../components/Loader';
import { ICourse } from '../types';

const CourseDetail: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { isAuthenticated } = useAuth();
  const [course, setCourse] = useState<ICourse | null>(null);
  const [isEnrolled, setIsEnrolled] = useState(false);
  const [loading, setLoading] = useState(true);
  const [expandedModule, setExpandedModule] = useState<number | null>(0);

  useEffect(() => {
    if (!id) return;
    const fetchData = async () => {
      try {
        const res = await courseApi.getCourse(id);
        setCourse(res.data.data);

        if (isAuthenticated) {
          const enrollRes = await courseApi.checkEnrollment(id);
          setIsEnrolled(enrollRes.data.data.isEnrolled);
        }
      } catch {
        navigate('/courses');
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [id, isAuthenticated]);

  if (loading) return <Loader fullPage />;
  if (!course) return null;

  const totalLessons = course.modules.reduce((a, m) => a + m.lessons.length, 0);
  const totalDuration = Math.floor(course.totalDuration / 60);

  const handleEnroll = () => {
    if (!isAuthenticated) {
      navigate('/login');
      return;
    }
    navigate(`/checkout/${course._id}`);
  };

  return (
    <div className="course-detail">
      <div className="container">
        <div className="course-detail-grid animate-fade-in">
          {/* Main Content */}
          <div className="course-detail-main">
            <span className="badge badge-primary" style={{ marginBottom: '12px' }}>
              {course.category}
            </span>
            <h1>{course.title}</h1>

            <p style={{ fontSize: '1.05rem', marginTop: '12px', marginBottom: '16px' }}>
              {course.shortDescription || course.description.slice(0, 200)}
            </p>

            <div className="course-detail-meta">
              <span>
                👤{' '}
                {typeof course.instructor === 'object'
                  ? course.instructor.name
                  : 'Instructor'}
              </span>
              <span>📖 {totalLessons} lessons</span>
              <span>⏱️ {totalDuration}h total</span>
              <span>📊 {course.level}</span>
              <span>🌐 {course.language}</span>
              <span>👥 {course.enrollmentCount} students</span>
            </div>

            {/* What You'll Learn */}
            {course.whatYouWillLearn?.length > 0 && (
              <div
                style={{
                  background: 'var(--bg-glass)',
                  border: '1px solid var(--border-color)',
                  borderRadius: 'var(--radius-lg)',
                  padding: 'var(--space-lg)',
                  marginBottom: 'var(--space-xl)',
                }}
              >
                <h3 style={{ marginBottom: '16px' }}>What You'll Learn</h3>
                <div
                  style={{
                    display: 'grid',
                    gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))',
                    gap: '10px',
                  }}
                >
                  {course.whatYouWillLearn.map((item, i) => (
                    <div
                      key={i}
                      style={{
                        display: 'flex',
                        alignItems: 'flex-start',
                        gap: '8px',
                        fontSize: '0.9rem',
                        color: 'var(--text-secondary)',
                      }}
                    >
                      <span style={{ color: 'var(--success)', flexShrink: 0 }}>✓</span>
                      {item}
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Description */}
            <div style={{ marginBottom: 'var(--space-xl)' }}>
              <h3 style={{ marginBottom: '12px' }}>About This Course</h3>
              <p style={{ whiteSpace: 'pre-line' }}>{course.description}</p>
            </div>

            {/* Requirements */}
            {course.requirements?.length > 0 && (
              <div style={{ marginBottom: 'var(--space-xl)' }}>
                <h3 style={{ marginBottom: '12px' }}>Requirements</h3>
                <ul style={{ paddingLeft: '20px' }}>
                  {course.requirements.map((req, i) => (
                    <li
                      key={i}
                      style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', marginBottom: '6px' }}
                    >
                      {req}
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {/* Course Content */}
            <div className="course-modules">
              <h3 style={{ marginBottom: '16px' }}>
                Course Content — {course.modules.length} modules, {totalLessons}{' '}
                lessons
              </h3>
              {course.modules.map((mod, idx) => (
                <div className="module-item" key={idx}>
                  <div
                    className="module-header"
                    onClick={() =>
                      setExpandedModule(expandedModule === idx ? null : idx)
                    }
                  >
                    <h4>
                      {expandedModule === idx ? '▾' : '▸'} {mod.title}
                    </h4>
                    <span style={{ fontSize: '0.82rem', color: 'var(--text-muted)' }}>
                      {mod.lessons.length} lessons
                    </span>
                  </div>
                  {expandedModule === idx && (
                    <div className="module-lessons">
                      {mod.lessons.map((lesson, li) => (
                        <div className="lesson-item" key={li}>
                          <span>📄</span>
                          <span style={{ flex: 1 }}>{lesson.title}</span>
                          <span style={{ color: 'var(--text-muted)' }}>
                            {lesson.duration}m
                          </span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              ))}
            </div>

            {/* Instructor */}
            {typeof course.instructor === 'object' && (
              <div
                style={{
                  marginTop: 'var(--space-xl)',
                  background: 'var(--bg-glass)',
                  border: '1px solid var(--border-color)',
                  borderRadius: 'var(--radius-lg)',
                  padding: 'var(--space-lg)',
                }}
              >
                <h3 style={{ marginBottom: '12px' }}>About the Instructor</h3>
                <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
                  <div
                    style={{
                      width: '56px',
                      height: '56px',
                      borderRadius: '50%',
                      background: 'var(--gradient-primary)',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      fontWeight: 700,
                      color: 'white',
                      fontSize: '1.1rem',
                      flexShrink: 0,
                    }}
                  >
                    {course.instructor.name.split(' ').map((n) => n[0]).join('')}
                  </div>
                  <div>
                    <h4>{course.instructor.name}</h4>
                    <p style={{ fontSize: '0.9rem' }}>
                      {course.instructor.bio || 'Expert instructor'}
                    </p>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Sidebar */}
          <div className="course-detail-sidebar">
            <div className="course-detail-card">
              <div className="course-detail-price">
                {course.price === 0 ? 'Free' : `₹${course.price.toLocaleString()}`}
              </div>

              {isEnrolled ? (
                <button
                  className="btn btn-success btn-lg"
                  style={{ width: '100%' }}
                  disabled
                >
                  ✓ Already Enrolled
                </button>
              ) : (
                <button
                  className="btn btn-primary btn-lg"
                  style={{ width: '100%' }}
                  onClick={handleEnroll}
                  id="enroll-btn"
                >
                  {course.price === 0 ? 'Enroll for Free' : 'Enroll Now'}
                </button>
              )}

              <ul className="course-detail-features">
                <li>
                  <span>📖</span> {totalLessons} lessons
                </li>
                <li>
                  <span>⏱️</span> {totalDuration}+ hours of content
                </li>
                <li>
                  <span>📊</span> {course.level} level
                </li>
                <li>
                  <span>🌐</span> {course.language}
                </li>
                <li>
                  <span>♾️</span> Lifetime access
                </li>
                <li>
                  <span>📱</span> Access on mobile & desktop
                </li>
                <li>
                  <span>🏆</span> Certificate of completion
                </li>
              </ul>

              {course.tags?.length > 0 && (
                <div>
                  <p
                    style={{
                      fontSize: '0.82rem',
                      color: 'var(--text-muted)',
                      marginBottom: '8px',
                    }}
                  >
                    Tags
                  </p>
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px' }}>
                    {course.tags.map((tag) => (
                      <span className="badge badge-primary" key={tag}>
                        {tag}
                      </span>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CourseDetail;
