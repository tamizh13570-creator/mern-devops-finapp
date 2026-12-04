import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import finappLogo from '../../assets/finapp-logo.png';
import './Welcome.css';

const Welcome = () => {
  const [demoLoading, setDemoLoading] = useState(false);
  const [demoError, setDemoError] = useState('');
  const { demoLogin, isAuthenticated } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    if (isAuthenticated) {
      navigate('/');
    }
  }, [isAuthenticated, navigate]);

  const handleDemoLogin = async () => {
    setDemoError('');
    setDemoLoading(true);
    try {
      await demoLogin();
      navigate('/');
    } catch (err) {
      setDemoError(err.response?.data?.message || 'Demo login failed. Please ensure the backend is running.');
      setDemoLoading(false);
    }
  };

  return (
    <div className="finapp-welcome-stage">
      <div className="welcome-split-shell">
        {/* Left: Editorial Overview */}
        <div className="welcome-editorial">
          <div className="welcome-wordmark">
            <img
              src={finappLogo}
              alt="FinApp logo"
              style={{ width: '32px', height: '32px', display: 'block', flexShrink: 0 }}
            />
            <span>FinApp</span>
          </div>

          <h1 className="welcome-headline">
            Track every rupee. <span>Zero clutter.</span>
          </h1>

          <p className="welcome-lead">
            A focused personal ledger for daily expenses, monthly category caps, recurring bills,
            and downloadable CSV, PDF, and JSON statements.
          </p>

          <div className="welcome-spec-list">
            <div className="welcome-spec-row">
              <i className="bi bi-lightning-charge welcome-spec-icon"></i>
              <div>
                <div className="welcome-spec-title">Quick Expense Entry</div>
                <p className="welcome-spec-desc">Log transactions with payment method, receipt upload, and tags in seconds.</p>
              </div>
            </div>

            <div className="welcome-spec-row">
              <i className="bi bi-pie-chart welcome-spec-icon"></i>
              <div>
                <div className="welcome-spec-title">Category Caps &amp; Alerts</div>
                <p className="welcome-spec-desc">Monitor monthly limits per category with threshold notifications before overspending.</p>
              </div>
            </div>

            <div className="welcome-spec-row">
              <i className="bi bi-file-earmark-arrow-down welcome-spec-icon"></i>
              <div>
                <div className="welcome-spec-title">Local Statement Exports</div>
                <p className="welcome-spec-desc">Export monthly records directly to your disk as formatted PDF, CSV, or JSON backups.</p>
              </div>
            </div>
          </div>
        </div>

        {/* Right: Access Panel */}
        <div className="welcome-action-panel">
          <h2 className="panel-heading">Open Your Ledger</h2>
          <p className="panel-caption">Sign in to your account or explore with pre-seeded sample data.</p>

          {demoError && (
            <div className="alert alert-danger py-2 small d-flex align-items-center gap-2 mb-3" role="alert">
              <i className="bi bi-exclamation-triangle-fill"></i>
              <div>{demoError}</div>
            </div>
          )}

          <div className="portal-actions-group">
            <button
              type="button"
              className="btn-portal-login"
              onClick={() => navigate('/login')}
            >
              <div className="btn-label-wrap">
                <span className="main-label">Sign In</span>
                <span className="sub-label">Use your registered email and password</span>
              </div>
              <i className="bi bi-arrow-right fs-5"></i>
            </button>

            <button
              type="button"
              className="btn-portal-demo"
              onClick={handleDemoLogin}
              disabled={demoLoading}
            >
              <div className="btn-label-wrap">
                <span className="main-label">Continue as Demo Account</span>
                <span className="sub-label">Preloaded budgets, expenses, and charts</span>
              </div>
              <span className="btn-demo-tag">
                {demoLoading ? 'Starting...' : 'Demo'}
              </span>
            </button>
          </div>

          <div className="portal-footer-links">
            <span>New to FinApp?</span>
            <Link to="/register">Create an account</Link>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Welcome;
