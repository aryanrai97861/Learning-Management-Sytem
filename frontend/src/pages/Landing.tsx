import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { courseApi } from '../api/courseApi';
import CourseCard from '../components/CourseCard';
import { ICourse } from '../types';

const Landing: React.FC = () => {
  const [courses, setCourses] = useState<ICourse[]>([]);

  useEffect(() => {
    courseApi.getCourses({ limit: 6 }).then((res) => {
      setCourses(res.data.data);
    }).catch(() => {});
  }, []);

  return (
    <div className="landing-page">
      {/* Hero */}
      <section className="hero">
        <div className="container">
          <h1>
            Learn Without Limits,{' '}
            <span className="text-gradient">Grow Without Boundaries</span>
          </h1>
          <p>
            Master in-demand skills with expert-led courses in web development,
            data science, cloud computing, and more. Start your journey today.
          </p>
          <div className="hero-actions">
            <Link to="/courses" className="btn btn-primary btn-lg">
              Explore Courses
            </Link>
            <Link to="/register" className="btn btn-secondary btn-lg">
              Get Started Free
            </Link>
          </div>

          <div className="hero-stats">
            <div>
              <div className="hero-stat-value">50+</div>
              <div className="hero-stat-label">Expert Courses</div>
            </div>
            <div>
              <div className="hero-stat-value">10K+</div>
              <div className="hero-stat-label">Active Students</div>
            </div>
            <div>
              <div className="hero-stat-value">95%</div>
              <div className="hero-stat-label">Satisfaction Rate</div>
            </div>
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="features">
        <div className="container">
          <h2>
            Why Choose <span className="text-gradient">LearnHub</span>?
          </h2>
          <div className="features-grid stagger-children">
            <div className="feature-card">
              <div className="feature-icon">🎓</div>
              <h4>Expert Instructors</h4>
              <p>
                Learn from industry professionals with years of real-world
                experience building production systems.
              </p>
            </div>
            <div className="feature-card">
              <div className="feature-icon">💻</div>
              <h4>Hands-On Projects</h4>
              <p>
                Build real-world projects that you can showcase in your
                portfolio. Learn by doing, not just watching.
              </p>
            </div>
            <div className="feature-card">
              <div className="feature-icon">📱</div>
              <h4>Learn Anywhere</h4>
              <p>
                Access your courses on any device, anytime. Our platform adapts
                to your schedule and learning style.
              </p>
            </div>
            <div className="feature-card">
              <div className="feature-icon">🏆</div>
              <h4>Certificates</h4>
              <p>
                Earn industry-recognized certificates upon course completion to
                boost your career prospects.
              </p>
            </div>
            <div className="feature-card">
              <div className="feature-icon">💰</div>
              <h4>Affordable Pricing</h4>
              <p>
                Premium quality courses at competitive prices. Use coupon codes
                for additional discounts.
              </p>
            </div>
            <div className="feature-card">
              <div className="feature-icon">🔄</div>
              <h4>Lifetime Access</h4>
              <p>
                Once enrolled, access course content forever including future
                updates and additions.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Featured Courses */}
      {courses.length > 0 && (
        <section style={{ padding: 'var(--space-3xl) 0' }}>
          <div className="container">
            <div style={{ textAlign: 'center', marginBottom: 'var(--space-2xl)' }}>
              <h2>
                Featured <span className="text-gradient">Courses</span>
              </h2>
              <p style={{ marginTop: '8px' }}>
                Start learning from our most popular courses
              </p>
            </div>
            <div className="courses-grid stagger-children">
              {courses.map((course) => (
                <CourseCard key={course._id} course={course} />
              ))}
            </div>
            <div style={{ textAlign: 'center', marginTop: 'var(--space-xl)' }}>
              <Link to="/courses" className="btn btn-secondary btn-lg">
                View All Courses →
              </Link>
            </div>
          </div>
        </section>
      )}

      {/* CTA */}
      <section style={{ padding: 'var(--space-3xl) 0' }}>
        <div className="container">
          <div
            style={{
              textAlign: 'center',
              background: 'var(--gradient-glow)',
              border: '1px solid var(--border-color)',
              borderRadius: 'var(--radius-xl)',
              padding: 'var(--space-3xl) var(--space-xl)',
            }}
          >
            <h2>Ready to Start Learning?</h2>
            <p style={{ maxWidth: '500px', margin: '12px auto 24px' }}>
              Join thousands of students who are already building their future
              with LearnHub.
            </p>
            <Link to="/register" className="btn btn-primary btn-lg">
              Create Free Account
            </Link>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="footer">
        <div className="container">
          <div className="footer-inner">
            <span className="footer-text">
              © 2026 LearnHub. All rights reserved.
            </span>
            <span className="footer-text">
              Built with ❤️ using MERN Stack
            </span>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default Landing;
