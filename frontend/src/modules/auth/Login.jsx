import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import finappLogo from '../../assets/finapp-logo.png';
import './Login.css';

const Login = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [demoLoading, setDemoLoading] = useState(false);
  const { login, demoLogin } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      await login(email, password);
      navigate('/');
    } catch (err) {
      const msg = err.response?.data?.message || 'Login failed. Please check your credentials.';
      setError(msg);
      if (err.response?.status === 403) {
        navigate('/verify-otp', { state: { email } });
      }
    } finally {
      setLoading(false);
    }
  };

  const handleDemoLogin = async () => {
    setError('');
    setDemoLoading(true);
    try {
      await demoLogin();
      navigate('/');
    } catch (err) {
      setError(err.response?.data?.message || 'Demo login failed. Please ensure the backend is running.');
    } finally {
      setDemoLoading(false);
    }
  };

  return (
    <div className="login-page">
      {/* Left Panel: Brand & Sample Ledger */}
      <aside className="login-left-panel" aria-label="FinApp overview">
        <div className="login-left-block login-left-block--brand">
          <div className="login-brand">
            <img
              src={finappLogo}
              alt="FinApp logo"
              className="login-brand-logo"
            />
            <span>FinApp</span>
          </div>
        </div>

        <div className="login-left-block login-left-block--hero">
          <h1 className="login-hero-heading">
            Every rupee,
            <br />
            accounted for.
          </h1>
          <p className="login-hero-subtext">
            Your personal finance ledger: income and spending in one clear place.
          </p>
        </div>

        <div className="login-left-block login-left-block--ledger">
          <div className="login-ledger-card" aria-hidden="true">
            <div className="login-ledger-header">
              <span>Sample ledger</span>
              <span>Amount</span>
            </div>
            <div className="login-ledger-row login-ledger-row--1">
              <span>Salary</span>
              <span className="login-ledger-amount login-ledger-amount--income">+ ₹50,000</span>
            </div>
            <div className="login-ledger-row login-ledger-row--2">
              <span>Rent</span>
              <span className="login-ledger-amount">− ₹14,000</span>
            </div>
            <div className="login-ledger-row login-ledger-row--3">
              <span>Groceries</span>
              <span className="login-ledger-amount">− ₹3,200</span>
            </div>
          </div>
        </div>
      </aside>

      {/* Right Panel: Sign-in Form */}
      <main className="login-right-panel">
        <div className="login-topbar">
          <Link to="/welcome" className="login-back-link">
            ← Back
          </Link>
        </div>

        <div className="login-form-container">
          <div className="login-header login-stagger login-stagger--1">
            <h2 className="login-heading">Welcome back</h2>
            <p className="login-subtext">Sign in to open your ledger.</p>
          </div>

          {error && (
            <div className="login-error" role="alert">
              <i className="bi bi-exclamation-triangle-fill" aria-hidden="true"></i>
              <span>{error}</span>
            </div>
          )}

          <form className="login-form" onSubmit={handleSubmit}>
            <div className="login-field login-stagger login-stagger--2">
              <label htmlFor="login-email" className="login-label">
                Email address
              </label>
              <input
                id="login-email"
                type="email"
                className="login-input"
                placeholder="name@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                autoComplete="email"
              />
            </div>

            <div className="login-field login-stagger login-stagger--3">
              <label htmlFor="login-password" className="login-label">
                Password
              </label>
              <div className="login-input-wrap">
                <input
                  id="login-password"
                  type={showPassword ? 'text' : 'password'}
                  className="login-input login-input--password"
                  placeholder="Enter your password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                  autoComplete="current-password"
                />
                <button
                  type="button"
                  className="login-password-toggle"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                >
                  {showPassword ? 'Hide' : 'Show'}
                </button>
              </div>
            </div>

            <button
              type="submit"
              className="login-btn-primary login-stagger login-stagger--4"
              disabled={loading || demoLoading}
            >
              {loading ? (
                <span className="spinner-border spinner-border-sm" role="status" aria-hidden="true"></span>
              ) : (
                'Sign in'
              )}
            </button>
          </form>

          <div className="login-divider login-stagger login-stagger--5">
            <span>or</span>
          </div>

          <button
            type="button"
            className="login-btn-demo login-stagger login-stagger--6"
            onClick={handleDemoLogin}
            disabled={demoLoading || loading}
          >
            {demoLoading ? (
              <>
                <span className="spinner-border spinner-border-sm" role="status" aria-hidden="true"></span>
                <span>Entering Demo Mode...</span>
              </>
            ) : (
              'Continue as demo user'
            )}
          </button>

          <p className="login-register-row login-stagger login-stagger--7">
            Don't have an account?{' '}
            <Link to="/register" className="login-register-link">
              Create an account
            </Link>
          </p>
        </div>
      </main>
    </div>
  );
};

export default Login;
