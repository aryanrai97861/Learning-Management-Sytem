import React, { useEffect, useState } from 'react';
import { courseApi } from '../../api/courseApi';
import Sidebar from '../../components/Sidebar';
import Modal from '../../components/Modal';
import Loader from '../../components/Loader';
import { ICourse, IPagination } from '../../types';

const AdminCourses: React.FC = () => {
  const [courses, setCourses] = useState<ICourse[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [pagination, setPagination] = useState<IPagination>({ page: 1, limit: 10, total: 0, pages: 0 });
  const [showModal, setShowModal] = useState(false);
  const [editCourse, setEditCourse] = useState<ICourse | null>(null);
  const [form, setForm] = useState({
    title: '', description: '', shortDescription: '', price: 0,
    category: 'Web Development', level: 'beginner', isPublished: false,
    tags: '', requirements: '', whatYouWillLearn: '',
  });

  const fetchCourses = async (page = 1) => {
    setLoading(true);
    try {
      const params: any = { page, limit: 10 };
      if (search) params.search = search;
      const res = await courseApi.getAllCoursesAdmin(params);
      setCourses(res.data.data);
      setPagination(res.data.pagination);
    } catch {} finally { setLoading(false); }
  };

  useEffect(() => { fetchCourses(); }, []);

  const openCreate = () => {
    setEditCourse(null);
    setForm({ title: '', description: '', shortDescription: '', price: 0, category: 'Web Development', level: 'beginner', isPublished: false, tags: '', requirements: '', whatYouWillLearn: '' });
    setShowModal(true);
  };

  const openEdit = (c: ICourse) => {
    setEditCourse(c);
    setForm({
      title: c.title, description: c.description, shortDescription: c.shortDescription || '',
      price: c.price, category: c.category, level: c.level, isPublished: c.isPublished,
      tags: c.tags?.join(', ') || '', requirements: c.requirements?.join('\n') || '',
      whatYouWillLearn: c.whatYouWillLearn?.join('\n') || '',
    });
    setShowModal(true);
  };

  const handleSave = async () => {
    const data = {
      ...form, price: Number(form.price),
      tags: form.tags.split(',').map((t) => t.trim()).filter(Boolean),
      requirements: form.requirements.split('\n').filter(Boolean),
      whatYouWillLearn: form.whatYouWillLearn.split('\n').filter(Boolean),
    };
    try {
      if (editCourse) {
        await courseApi.updateCourse(editCourse._id, data);
      } else {
        await courseApi.createCourse(data);
      }
      setShowModal(false);
      fetchCourses(pagination.page);
    } catch {}
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Delete this course?')) return;
    try { await courseApi.deleteCourse(id); fetchCourses(pagination.page); } catch {}
  };

  return (
    <div className="admin-layout">
      <Sidebar />
      <div className="sidebar-content">
        <div className="page-header animate-fade-in">
          <h1>Course <span className="text-gradient">Management</span></h1>
          <p>Create, edit, and manage courses</p>
        </div>

        <div className="toolbar animate-fade-in">
          <form onSubmit={(e) => { e.preventDefault(); fetchCourses(1); }} className="search-bar">
            <span className="search-bar-icon">🔍</span>
            <input type="text" placeholder="Search courses..." value={search} onChange={(e) => setSearch(e.target.value)} />
          </form>
          <button className="btn btn-primary" onClick={openCreate}>+ New Course</button>
        </div>

        {loading ? <Loader /> : (
          <>
            <div className="table-container animate-fade-in">
              <table>
                <thead>
                  <tr><th>Course</th><th>Instructor</th><th>Price</th><th>Enrolled</th><th>Status</th><th>Actions</th></tr>
                </thead>
                <tbody>
                  {courses.map((c) => (
                    <tr key={c._id}>
                      <td>
                        <strong>{c.title}</strong><br />
                        <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>{c.category}</span>
                      </td>
                      <td>{typeof c.instructor === 'object' ? c.instructor.name : '—'}</td>
                      <td style={{ fontWeight: 600 }}>₹{c.price.toLocaleString()}</td>
                      <td>{c.enrollmentCount}</td>
                      <td><span className={`badge ${c.isPublished ? 'badge-success' : 'badge-warning'}`}>{c.isPublished ? 'Published' : 'Draft'}</span></td>
                      <td>
                        <div style={{ display: 'flex', gap: '6px' }}>
                          <button className="btn btn-ghost btn-sm" onClick={() => openEdit(c)}>✏️</button>
                          <button className="btn btn-ghost btn-sm" onClick={() => handleDelete(c._id)} style={{ color: 'var(--danger)' }}>🗑️</button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {pagination.pages > 1 && (
              <div className="pagination">
                {Array.from({ length: pagination.pages }, (_, i) => i + 1).map((p) => (
                  <button key={p} className={`pagination-btn ${p === pagination.page ? 'active' : ''}`} onClick={() => fetchCourses(p)}>{p}</button>
                ))}
              </div>
            )}
          </>
        )}

        <Modal isOpen={showModal} onClose={() => setShowModal(false)} title={editCourse ? 'Edit Course' : 'New Course'} footer={
          <><button className="btn btn-secondary" onClick={() => setShowModal(false)}>Cancel</button><button className="btn btn-primary" onClick={handleSave}>Save</button></>
        }>
          <div className="form-group">
            <label className="form-label">Title</label>
            <input className="form-input" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} required />
          </div>
          <div className="form-group">
            <label className="form-label">Short Description</label>
            <input className="form-input" value={form.shortDescription} onChange={(e) => setForm({ ...form, shortDescription: e.target.value })} />
          </div>
          <div className="form-group">
            <label className="form-label">Full Description</label>
            <textarea className="form-textarea" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} required />
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
            <div className="form-group">
              <label className="form-label">Price (₹)</label>
              <input type="number" className="form-input" value={form.price} onChange={(e) => setForm({ ...form, price: Number(e.target.value) })} min="0" />
            </div>
            <div className="form-group">
              <label className="form-label">Category</label>
              <select className="form-select" value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })}>
                {['Web Development','Mobile Development','Data Science','Machine Learning','DevOps','Cloud Computing','Cybersecurity','UI/UX Design','Digital Marketing','Business','Other'].map((c) => (
                  <option key={c} value={c}>{c}</option>
                ))}
              </select>
            </div>
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
            <div className="form-group">
              <label className="form-label">Level</label>
              <select className="form-select" value={form.level} onChange={(e) => setForm({ ...form, level: e.target.value })}>
                <option value="beginner">Beginner</option>
                <option value="intermediate">Intermediate</option>
                <option value="advanced">Advanced</option>
              </select>
            </div>
            <div className="form-group" style={{ display: 'flex', alignItems: 'flex-end' }}>
              <label className="form-label" style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
                <input type="checkbox" checked={form.isPublished} onChange={(e) => setForm({ ...form, isPublished: e.target.checked })} />
                Published
              </label>
            </div>
          </div>
          <div className="form-group">
            <label className="form-label">Tags (comma separated)</label>
            <input className="form-input" value={form.tags} onChange={(e) => setForm({ ...form, tags: e.target.value })} placeholder="react, node.js, mongodb" />
          </div>
          <div className="form-group">
            <label className="form-label">Requirements (one per line)</label>
            <textarea className="form-textarea" value={form.requirements} onChange={(e) => setForm({ ...form, requirements: e.target.value })} />
          </div>
          <div className="form-group">
            <label className="form-label">What You'll Learn (one per line)</label>
            <textarea className="form-textarea" value={form.whatYouWillLearn} onChange={(e) => setForm({ ...form, whatYouWillLearn: e.target.value })} />
          </div>
        </Modal>
      </div>
    </div>
  );
};

export default AdminCourses;
