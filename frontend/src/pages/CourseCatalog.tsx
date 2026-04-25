import React, { useEffect, useState } from 'react';
import { courseApi } from '../api/courseApi';
import CourseCard from '../components/CourseCard';
import Loader from '../components/Loader';
import { ICourse, IPagination } from '../types';

const categories = [
  'All',
  'Web Development',
  'Mobile Development',
  'Data Science',
  'Machine Learning',
  'DevOps',
  'Cloud Computing',
  'Cybersecurity',
  'UI/UX Design',
  'Digital Marketing',
  'Business',
];

const CourseCatalog: React.FC = () => {
  const [courses, setCourses] = useState<ICourse[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('');
  const [level, setLevel] = useState('');
  const [sort, setSort] = useState('-createdAt');
  const [pagination, setPagination] = useState<IPagination>({
    page: 1,
    limit: 12,
    total: 0,
    pages: 0,
  });

  const fetchCourses = async (page = 1) => {
    setLoading(true);
    try {
      const params: any = { page, limit: 12, sort };
      if (search) params.search = search;
      if (category && category !== 'All') params.category = category;
      if (level) params.level = level;

      const res = await courseApi.getCourses(params);
      setCourses(res.data.data);
      setPagination(res.data.pagination);
    } catch {
      setCourses([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCourses();
  }, [category, level, sort]);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    fetchCourses(1);
  };

  return (
    <div className="catalog-page">
      <div className="container">
        <div className="catalog-header animate-fade-in">
          <h1>
            Explore <span className="text-gradient">Courses</span>
          </h1>
          <p>Discover courses that match your interests and career goals</p>
        </div>

        {/* Filters */}
        <div className="catalog-filters animate-fade-in">
          <form onSubmit={handleSearch} className="search-bar" style={{ flex: 1 }}>
            <span className="search-bar-icon">🔍</span>
            <input
              type="text"
              placeholder="Search courses..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              id="catalog-search"
            />
          </form>

          <select
            className="form-select"
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            id="catalog-category"
          >
            {categories.map((cat) => (
              <option key={cat} value={cat === 'All' ? '' : cat}>
                {cat}
              </option>
            ))}
          </select>

          <select
            className="form-select"
            value={level}
            onChange={(e) => setLevel(e.target.value)}
            id="catalog-level"
          >
            <option value="">All Levels</option>
            <option value="beginner">Beginner</option>
            <option value="intermediate">Intermediate</option>
            <option value="advanced">Advanced</option>
          </select>

          <select
            className="form-select"
            value={sort}
            onChange={(e) => setSort(e.target.value)}
            id="catalog-sort"
          >
            <option value="-createdAt">Newest</option>
            <option value="price">Price: Low to High</option>
            <option value="-price">Price: High to Low</option>
            <option value="-enrollmentCount">Most Popular</option>
          </select>
        </div>

        {/* Results */}
        {loading ? (
          <Loader />
        ) : courses.length === 0 ? (
          <div className="empty-state">
            <div className="empty-state-icon">📚</div>
            <h3>No courses found</h3>
            <p>Try adjusting your filters or search terms</p>
          </div>
        ) : (
          <>
            <p style={{ marginBottom: 'var(--space-lg)', color: 'var(--text-muted)', fontSize: '0.9rem' }}>
              Showing {courses.length} of {pagination.total} courses
            </p>
            <div className="courses-grid stagger-children">
              {courses.map((course) => (
                <CourseCard key={course._id} course={course} />
              ))}
            </div>

            {/* Pagination */}
            {pagination.pages > 1 && (
              <div className="pagination">
                <button
                  className="pagination-btn"
                  disabled={pagination.page <= 1}
                  onClick={() => fetchCourses(pagination.page - 1)}
                >
                  ‹
                </button>
                {Array.from({ length: pagination.pages }, (_, i) => i + 1).map(
                  (p) => (
                    <button
                      key={p}
                      className={`pagination-btn ${p === pagination.page ? 'active' : ''}`}
                      onClick={() => fetchCourses(p)}
                    >
                      {p}
                    </button>
                  )
                )}
                <button
                  className="pagination-btn"
                  disabled={pagination.page >= pagination.pages}
                  onClick={() => fetchCourses(pagination.page + 1)}
                >
                  ›
                </button>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
};

export default CourseCatalog;
