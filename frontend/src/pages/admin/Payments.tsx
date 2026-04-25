import React, { useEffect, useState } from 'react';
import { paymentApi } from '../../api/paymentApi';
import Sidebar from '../../components/Sidebar';
import StatsCard from '../../components/StatsCard';
import Loader from '../../components/Loader';
import { IPayment, IPagination } from '../../types';

const AdminPayments: React.FC = () => {
  const [payments, setPayments] = useState<IPayment[]>([]);
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState({ totalRevenue: 0, completedCount: 0 });
  const [statusFilter, setStatusFilter] = useState('');
  const [pagination, setPagination] = useState<IPagination>({ page: 1, limit: 10, total: 0, pages: 0 });

  const fetchPayments = async (page = 1) => {
    setLoading(true);
    try {
      const params: any = { page, limit: 10 };
      if (statusFilter) params.status = statusFilter;
      const res = await paymentApi.getAllPayments(params);
      setPayments(res.data.data);
      setPagination(res.data.pagination);
      setStats(res.data.stats);
    } catch {} finally { setLoading(false); }
  };

  useEffect(() => { fetchPayments(); }, [statusFilter]);

  const handleRefund = async (id: string) => {
    if (!confirm('Process refund for this payment?')) return;
    try {
      await paymentApi.processRefund(id, 'Admin refund');
      fetchPayments(pagination.page);
    } catch {}
  };

  const statusBadge = (status: string) => {
    const map: Record<string, string> = { completed: 'badge-success', created: 'badge-warning', failed: 'badge-danger', refunded: 'badge-info' };
    return map[status] || 'badge-primary';
  };

  return (
    <div className="admin-layout">
      <Sidebar />
      <div className="sidebar-content">
        <div className="page-header animate-fade-in">
          <h1>Payment <span className="text-gradient">Management</span></h1>
          <p>Track all transactions and process refunds</p>
        </div>

        <div className="admin-stats animate-fade-in" style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))' }}>
          <StatsCard icon="💰" value={`₹${stats.totalRevenue.toLocaleString()}`} label="Total Revenue" color="green" />
          <StatsCard icon="✅" value={stats.completedCount} label="Completed Payments" color="blue" />
          <StatsCard icon="📊" value={pagination.total} label="All Transactions" color="purple" />
        </div>

        <div className="toolbar animate-fade-in">
          <div />
          <select className="form-select" value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)} style={{ minWidth: '150px' }}>
            <option value="">All Status</option>
            <option value="completed">Completed</option>
            <option value="created">Pending</option>
            <option value="failed">Failed</option>
            <option value="refunded">Refunded</option>
          </select>
        </div>

        {loading ? <Loader /> : (
          <>
            <div className="table-container animate-fade-in">
              <table>
                <thead>
                  <tr><th>Student</th><th>Course</th><th>Amount</th><th>Discount</th><th>Status</th><th>Date</th><th>Actions</th></tr>
                </thead>
                <tbody>
                  {payments.map((p) => (
                    <tr key={p._id}>
                      <td>
                        <strong>{typeof p.user === 'object' ? p.user.name : '—'}</strong><br />
                        <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>{typeof p.user === 'object' ? p.user.email : ''}</span>
                      </td>
                      <td>{typeof p.course === 'object' ? p.course.title : '—'}</td>
                      <td style={{ fontWeight: 600 }}>₹{p.amount?.toLocaleString()}</td>
                      <td style={{ color: p.discount > 0 ? 'var(--success)' : 'var(--text-muted)' }}>
                        {p.discount > 0 ? `-₹${p.discount.toLocaleString()}` : '—'}
                      </td>
                      <td><span className={`badge ${statusBadge(p.status)}`}>{p.status}</span></td>
                      <td style={{ color: 'var(--text-muted)', fontSize: '0.85rem' }}>{new Date(p.createdAt).toLocaleDateString()}</td>
                      <td>
                        {p.status === 'completed' && (
                          <button className="btn btn-ghost btn-sm" onClick={() => handleRefund(p._id)} style={{ color: 'var(--warning)' }}>
                            ↩️ Refund
                          </button>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {pagination.pages > 1 && (
              <div className="pagination">
                {Array.from({ length: pagination.pages }, (_, i) => i + 1).map((p) => (
                  <button key={p} className={`pagination-btn ${p === pagination.page ? 'active' : ''}`} onClick={() => fetchPayments(p)}>{p}</button>
                ))}
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
};

export default AdminPayments;
