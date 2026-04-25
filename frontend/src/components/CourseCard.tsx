import React from 'react';
import { useNavigate } from 'react-router-dom';
import { ICourse } from '../types';

interface CourseCardProps {
  course: ICourse;
}

const categoryIcons: Record<string, string> = {
  'Web Development': '🌐',
  'Mobile Development': '📱',
  'Data Science': '📊',
  'Machine Learning': '🤖',
  'DevOps': '⚙️',
  'Cloud Computing': '☁️',
  'Cybersecurity': '🔒',
  'UI/UX Design': '🎨',
  'Digital Marketing': '📈',
  'Business': '💼',
  Other: '📦',
};

const CourseCard: React.FC<CourseCardProps> = ({ course }) => {
  const navigate = useNavigate();

  const formatDuration = (minutes: number) => {
    const hours = Math.floor(minutes / 60);
    return hours > 0 ? `${hours}h ${minutes % 60}m` : `${minutes}m`;
  };

  const totalLessons = course.modules.reduce(
    (acc, mod) => acc + mod.lessons.length,
    0
  );

  return (
    <div
      className="course-card"
      onClick={() => navigate(`/courses/${course._id}`)}
      id={`course-card-${course._id}`}
    >
      <div
        className="course-card-thumb"
        style={{
          background: course.thumbnail
            ? `url(${course.thumbnail}) center/cover`
            : undefined,
        }}
      >
        {!course.thumbnail && (categoryIcons[course.category] || '📦')}
      </div>

      <div className="course-card-body">
        <div className="course-card-category">{course.category}</div>
        <h3 className="course-card-title">{course.title}</h3>
        <p className="course-card-instructor">
          by {typeof course.instructor === 'object' ? course.instructor.name : 'Instructor'}
        </p>

        <div className="course-card-meta">
          <span>📖 {totalLessons} lessons</span>
          <span>⏱️ {formatDuration(course.totalDuration)}</span>
          <span>
            <span className={`badge badge-${course.level === 'beginner' ? 'success' : course.level === 'intermediate' ? 'warning' : 'danger'}`}>
              {course.level}
            </span>
          </span>
        </div>

        <div className="course-card-footer">
          <span className={`course-card-price ${course.price === 0 ? 'free' : ''}`}>
            {course.price === 0 ? 'Free' : `₹${course.price.toLocaleString()}`}
          </span>
          <span style={{ fontSize: '0.82rem', color: 'var(--text-muted)' }}>
            {course.enrollmentCount} enrolled
          </span>
        </div>
      </div>
    </div>
  );
};

export default CourseCard;
