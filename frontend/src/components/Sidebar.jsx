import React from 'react';
import { NavLink, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const Sidebar = ({ isOpen, showMobile, onClose, onCloseMobile }) => {
  const { logout, user } = useAuth();
  const isVisible = isOpen ?? showMobile ?? false;
  const handleClose = onClose || onCloseMobile;

  const ledgerItems = [
    { to: '/', label: 'Overview', icon: 'bi-grid-1x2' },
    { to: '/expenses', label: 'Expenses', icon: 'bi-arrow-up-right-circle' },
    { to: '/income', label: 'Income', icon: 'bi-arrow-down-left-circle' },
    { to: '/budgets', label: 'Budgets & Alerts', icon: 'bi-pie-chart' },
  ];

  const manageItems = [
    { to: '/categories', label: 'Categories', icon: 'bi-tags' },
    { to: '/recurring', label: 'Recurring Bills', icon: 'bi-arrow-repeat' },
    { to: '/reports', label: 'Exports & Reports', icon: 'bi-file-earmark-arrow-down' },
    { to: '/settings', label: 'Settings & PIN', icon: 'bi-sliders' },
  ];

  const renderLink = (item) => (
    <NavLink
      key={item.to}
      to={item.to}
      end={item.to === '/'}
      className={({ isActive }) => `nav-item-link ${isActive ? 'active' : ''}`}
      onClick={handleClose}
    >
      <i className={`bi ${item.icon}`}></i>
      <span className="flex-grow-1">{item.label}</span>
    </NavLink>
  );

  return (
    <aside className={`sidebar ${isVisible ? 'show' : ''}`}>
      <button
        type="button"
        className="sidebar-close-btn"
        onClick={handleClose}
        aria-label="Close sidebar"
      >
        <i className="bi bi-x-lg"></i>
      </button>

      <Link to="/" className="sidebar-brand" onClick={handleClose}>
        <span className="sidebar-brand-mark">
          <i className="bi bi-wallet2"></i>
        </span>
        <div>
          <div className="sidebar-brand-title">FinApp</div>
          <div className="sidebar-brand-sub">Personal Ledger</div>
        </div>
        {user?.isDemo && (
          <span className="badge ms-auto bg-warning text-dark" style={{ fontSize: '0.62rem' }}>
            DEMO
          </span>
        )}
      </Link>

      <nav className="sidebar-nav">
        <div className="sidebar-section-label">Ledger</div>
        {ledgerItems.map(renderLink)}

        <div className="sidebar-section-label mt-3">Manage</div>
        {manageItems.map(renderLink)}
      </nav>

      <div className="p-3" style={{ borderTop: '1px solid rgba(255,255,255,0.08)' }}>
        <button
          type="button"
          className="btn btn-outline-danger w-100 d-flex align-items-center justify-content-center gap-2"
          onClick={() => {
            if (handleClose) handleClose();
            logout();
          }}
        >
          <i className="bi bi-box-arrow-right"></i>
          <span>Sign Out</span>
        </button>
      </div>
    </aside>
  );
};

export default Sidebar;
