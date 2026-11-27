import React from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const DemoBanner = () => {
  const { user } = useAuth();

  if (!user?.isDemo) return null;

  return (
    <div
      className="py-2 px-4"
      style={{
        background: 'rgba(245, 158, 11, 0.09)',
        borderBottom: '1px solid rgba(245, 158, 11, 0.25)',
      }}
    >
      <div className="d-flex flex-column flex-md-row align-items-md-center justify-content-between gap-2">
        <div className="d-flex align-items-center gap-2 small">
          <span className="badge bg-warning text-dark fw-bold px-2 py-1" style={{ fontSize: '0.68rem' }}>
            DEMO
          </span>
          <span className="text-dark">
            Browsing in Demo Mode (max 15 expenses, 3 budgets, security deletion disabled).
          </span>
        </div>
        <Link
          to="/register"
          className="btn btn-sm btn-warning text-dark px-3 py-1 fw-semibold text-nowrap"
          style={{ fontSize: '0.78rem' }}
        >
          Create Full Account
        </Link>
      </div>
    </div>
  );
};

export default DemoBanner;
