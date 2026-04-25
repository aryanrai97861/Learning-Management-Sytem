import React, { useEffect, useState } from 'react';
import { couponApi } from '../../api/couponApi';
import Sidebar from '../../components/Sidebar';
import Modal from '../../components/Modal';
import Loader from '../../components/Loader';
import { ICoupon, IPagination } from '../../types';

const AdminCoupons: React.FC = () => {
  const [coupons, setCoupons] = useState<ICoupon[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [pagination, setPagination] = useState<IPagination>({ page: 1, limit: 10, total: 0, pages: 0 });
  const [showModal, setShowModal] = useState(false);
  const [editCoupon, setEditCoupon] = useState<ICoupon | null>(null);
  const [form, setForm] = useState({
    code: '', discountType: 'percent' as 'flat' | 'percent', discountValue: 0,
    minPurchase: 0, maxDiscount: 0, validFrom: '', validUntil: '',
    maxUsage: 0, isActive: true,
  });

  const fetchCoupons = async (page = 1) => {
    setLoading(true);
    try {
      const params: any = { page, limit: 10 };
      if (search) params.search = search;
      const res = await couponApi.getCoupons(params);
      setCoupons(res.data.data);
      setPagination(res.data.pagination);
    } catch {} finally { setLoading(false); }
  };

  useEffect(() => { fetchCoupons(); }, []);

  const openCreate = () => {
    setEditCoupon(null);
    setForm({ code: '', discountType: 'percent', discountValue: 0, minPurchase: 0, maxDiscount: 0, validFrom: '', validUntil: '', maxUsage: 0, isActive: true });
    setShowModal(true);
  };

  const openEdit = (c: ICoupon) => {
    setEditCoupon(c);
    setForm({
      code: c.code, discountType: c.discountType, discountValue: c.discountValue,
      minPurchase: c.minPurchase, maxDiscount: c.maxDiscount,
      validFrom: c.validFrom?.slice(0, 10) || '', validUntil: c.validUntil?.slice(0, 10) || '',
      maxUsage: c.maxUsage, isActive: c.isActive,
    });
    setShowModal(true);
  };

  const handleSave = async () => {
    const data = { ...form, discountValue: Number(form.discountValue), minPurchase: Number(form.minPurchase), maxDiscount: Number(form.maxDiscount), maxUsage: Number(form.maxUsage) };
    try {
      if (editCoupon) { await couponApi.updateCoupon(editCoupon._id, data); }
      else { await couponApi.createCoupon(data); }
      setShowModal(false);
      fetchCoupons(pagination.page);
    } catch {}
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Delete this coupon?')) return;
    try { await couponApi.deleteCoupon(id); fetchCoupons(pagination.page); } catch {}
  };

  const isExpired = (date: string) => new Date(date) < new Date();

  return (
    <div className="admin-layout">
      <Sidebar />
      <div className="sidebar-content">
        <div className="page-header animate-fade-in">
          <h1>Coupon <span className="text-gradient">Management</span></h1>
          <p>Create and manage discount coupons</p>
        </div>

        <div className="toolbar animate-fade-in">
          <form onSubmit={(e) => { e.preventDefault(); fetchCoupons(1); }} className="search-bar">
            <span className="search-bar-icon">🔍</span>
            <input type="text" placeholder="Search coupon codes..." value={search} onChange={(e) => setSearch(e.target.value)} />
          </form>
          <button className="btn btn-primary" onClick={openCreate}>+ New Coupon</button>
        </div>

        {loading ? <Loader /> : (
          <>
            <div className="table-container animate-fade-in">
              <table>
                <thead>
                  <tr><th>Code</th><th>Discount</th><th>Min Purchase</th><th>Usage</th><th>Valid Until</th><th>Status</th><th>Actions</th></tr>
                </thead>
                <tbody>
                  {coupons.map((c) => (
                    <tr key={c._id}>
                      <td><strong style={{ fontFamily: 'monospace', fontSize: '0.95rem' }}>{c.code}</strong></td>
                      <td style={{ fontWeight: 600 }}>
                        {c.discountType === 'percent' ? `${c.discountValue}%` : `₹${c.discountValue}`}
                        {c.maxDiscount > 0 && <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}> (max ₹{c.maxDiscount})</span>}
                      </td>
                      <td>₹{c.minPurchase}</td>
                      <td>{c.usageCount}{c.maxUsage > 0 ? `/${c.maxUsage}` : '/∞'}</td>
                      <td>
                        <span style={{ color: isExpired(c.validUntil) ? 'var(--danger)' : 'var(--text-muted)', fontSize: '0.85rem' }}>
                          {new Date(c.validUntil).toLocaleDateString()}
                        </span>
                      </td>
                      <td>
                        <span className={`badge ${c.isActive && !isExpired(c.validUntil) ? 'badge-success' : 'badge-danger'}`}>
                          {c.isActive && !isExpired(c.validUntil) ? 'Active' : isExpired(c.validUntil) ? 'Expired' : 'Inactive'}
                        </span>
                      </td>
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
                  <button key={p} className={`pagination-btn ${p === pagination.page ? 'active' : ''}`} onClick={() => fetchCoupons(p)}>{p}</button>
                ))}
              </div>
            )}
          </>
        )}

        <Modal isOpen={showModal} onClose={() => setShowModal(false)} title={editCoupon ? 'Edit Coupon' : 'New Coupon'} footer={
          <><button className="btn btn-secondary" onClick={() => setShowModal(false)}>Cancel</button><button className="btn btn-primary" onClick={handleSave}>Save</button></>
        }>
          <div className="form-group">
            <label className="form-label">Coupon Code</label>
            <input className="form-input" value={form.code} onChange={(e) => setForm({ ...form, code: e.target.value.toUpperCase() })} placeholder="e.g. WELCOME50" required style={{ fontFamily: 'monospace', textTransform: 'uppercase' }} />
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
            <div className="form-group">
              <label className="form-label">Discount Type</label>
              <select className="form-select" value={form.discountType} onChange={(e) => setForm({ ...form, discountType: e.target.value as 'flat' | 'percent' })}>
                <option value="percent">Percentage (%)</option>
                <option value="flat">Flat Amount (₹)</option>
              </select>
            </div>
            <div className="form-group">
              <label className="form-label">Discount Value</label>
              <input type="number" className="form-input" value={form.discountValue} onChange={(e) => setForm({ ...form, discountValue: Number(e.target.value) })} min="0" />
            </div>
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
            <div className="form-group">
              <label className="form-label">Min Purchase (₹)</label>
              <input type="number" className="form-input" value={form.minPurchase} onChange={(e) => setForm({ ...form, minPurchase: Number(e.target.value) })} min="0" />
            </div>
            <div className="form-group">
              <label className="form-label">Max Discount (₹)</label>
              <input type="number" className="form-input" value={form.maxDiscount} onChange={(e) => setForm({ ...form, maxDiscount: Number(e.target.value) })} min="0" />
            </div>
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
            <div className="form-group">
              <label className="form-label">Valid From</label>
              <input type="date" className="form-input" value={form.validFrom} onChange={(e) => setForm({ ...form, validFrom: e.target.value })} required />
            </div>
            <div className="form-group">
              <label className="form-label">Valid Until</label>
              <input type="date" className="form-input" value={form.validUntil} onChange={(e) => setForm({ ...form, validUntil: e.target.value })} required />
            </div>
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
            <div className="form-group">
              <label className="form-label">Max Usage (0 = unlimited)</label>
              <input type="number" className="form-input" value={form.maxUsage} onChange={(e) => setForm({ ...form, maxUsage: Number(e.target.value) })} min="0" />
            </div>
            <div className="form-group" style={{ display: 'flex', alignItems: 'flex-end' }}>
              <label className="form-label" style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
                <input type="checkbox" checked={form.isActive} onChange={(e) => setForm({ ...form, isActive: e.target.checked })} />
                Active
              </label>
            </div>
          </div>
        </Modal>
      </div>
    </div>
  );
};

export default AdminCoupons;
