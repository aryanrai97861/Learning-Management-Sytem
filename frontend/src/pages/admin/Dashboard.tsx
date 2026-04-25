import React, { useEffect, useState } from 'react';
import { userApi } from '../../api/userApi';
import StatsCard from '../../components/StatsCard';
import Sidebar from '../../components/Sidebar';
import Loader from '../../components/Loader';
import { IPayment } from '../../types';

const AdminDashboard: React.FC = () => {
  const [stats, setStats] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    userApi
      .getDashboard()
      .then((res) => setStats(res.data.data))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <><Sidebar /><div className="sidebar-content"><Loader /></div></>;

  return (
    <div className="admin-layout">
      <Sidebar />
      <div className="sidebar-content">
        <div className="page-header animate-fade-in">
          <h1>Admin <span className="text-gradient">Dashboard</span></h1>
          <p>Overview of your learning platform</p>
        </div>

        <div className="admin-stats stagger-children">
          <StatsCard icon="👥" value={stats?.totalUsers || 0} label="Total Users" color="purple" />
          <StatsCard icon="📚" value={stats?.totalCourses || 0} label="Total Courses" color="blue" />
          <StatsCard icon="💳" value={stats?.totalPayments || 0} label="Payments" color="green" />
          <StatsCard
            icon="💰"
            value={`₹${(stats?.totalRevenue || 0).toLocaleString()}`}
            label="Total Revenue"
            color="yellow"
          />
        </div>

        {/* Recent Payments */}
        <div style={{ marginTop: 'var(--space-xl)' }}>
          <h3 style={{ marginBottom: 'var(--space-md)' }}>Recent Payments</h3>
          <div className="table-container">
            <table>
              <thead>
                <tr>
                  <th>Student</th>
                  <th>Course</th>
                  <th>Amount</th>
                  <th>Date</th>
                </tr>
              </thead>
              <tbody>
                {(stats?.recentPayments || []).map((p: IPayment) => (
                  <tr key={p._id}>
                    <td>
                      <strong>{typeof p.user === 'object' ? p.user.name : '—'}</strong>
                      <br />
                      <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                        {typeof p.user === 'object' ? p.user.email : ''}
                      </span>
                    </td>
                    <td>{typeof p.course === 'object' ? p.course.title : '—'}</td>
                    <td style={{ fontWeight: 600 }}>₹{p.amount?.toLocaleString()}</td>
                    <td style={{ color: 'var(--text-muted)' }}>
                      {new Date(p.createdAt).toLocaleDateString()}
                    </td>
                  </tr>
                ))}
                {(!stats?.recentPayments || stats.recentPayments.length === 0) && (
                  <tr>
                    <td colSpan={4} className="text-center" style={{ padding: '30px', color: 'var(--text-muted)' }}>
                      No payments yet
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdminDashboard;
