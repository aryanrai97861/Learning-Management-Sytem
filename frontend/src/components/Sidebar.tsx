import React from 'react';
import { Link, useLocation } from 'react-router-dom';

const sidebarItems = [
  { path: '/admin', label: 'Dashboard', icon: '📊' },
  { path: '/admin/users', label: 'Users', icon: '👥' },
  { path: '/admin/courses', label: 'Courses', icon: '📚' },
  { path: '/admin/payments', label: 'Payments', icon: '💳' },
  { path: '/admin/coupons', label: 'Coupons', icon: '🎟️' },
];

const Sidebar: React.FC = () => {
  const location = useLocation();

  return (
    <aside className="sidebar">
      <div className="sidebar-title">Management</div>
      <ul className="sidebar-nav">
        {sidebarItems.map((item) => (
          <li key={item.path}>
            <Link
              to={item.path}
              className={`sidebar-link ${
                location.pathname === item.path ? 'active' : ''
              }`}
            >
              <span>{item.icon}</span>
              {item.label}
            </Link>
          </li>
        ))}
      </ul>

      <div className="sidebar-title">Quick Links</div>
      <ul className="sidebar-nav">
        <li>
          <Link to="/courses" className="sidebar-link">
            <span>🌐</span> View Site
          </Link>
        </li>
        <li>
          <Link to="/profile" className="sidebar-link">
            <span>⚙️</span> Settings
          </Link>
        </li>
      </ul>
    </aside>
  );
};

export default Sidebar;
