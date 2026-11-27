import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';

const Login = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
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
    <div className="d-flex align-items-start align-items-sm-center justify-content-center min-vh-100 p-3">
      <div
        className="card p-4 p-md-5"
        style={{ width: '100%', maxWidth: '440px' }}
      >
        <div className="d-flex justify-content-between align-items-center mb-4">
          <Link
            to="/welcome"
            className="text-muted small text-decoration-none d-inline-flex align-items-center gap-1"
          >
            <i className="bi bi-arrow-left"></i>
            <span>Back</span>
          </Link>
          <span className="ledger-pill">
            <i className="bi bi-shield-lock text-primary"></i> FinApp
          </span>
        </div>

        <div className="mb-4">
          <h3 className="fw-bold mb-1" style={{ letterSpacing: '-0.025em' }}>Sign in</h3>
          <p className="text-muted small mb-0">Enter your credentials to open your ledger</p>
        </div>

        {error && (
          <div className="alert alert-danger py-2 small d-flex align-items-center gap-2 mb-3" role="alert">
            <i className="bi bi-exclamation-triangle-fill"></i>
            <div>{error}</div>
          </div>
        )}

        <form onSubmit={handleSubmit}>
          <div className="mb-3">
            <label className="form-label small fw-semibold">Email Address</label>
            <div className="input-group">
              <span className="input-group-text border-end-0">
                <i className="bi bi-envelope text-muted"></i>
              </span>
              <input
                type="email"
                className="form-control border-start-0"
                placeholder="name@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                style={{ fontSize: '15px' }}
              />
            </div>
          </div>

          <div className="mb-4">
            <label className="form-label small fw-semibold">Password</label>
            <div className="input-group">
              <span className="input-group-text border-end-0">
                <i className="bi bi-lock text-muted"></i>
              </span>
              <input
                type="password"
                className="form-control border-start-0"
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                style={{ fontSize: '15px' }}
              />
            </div>
          </div>

          <button
            type="submit"
            className="btn btn-primary w-100 py-2 fw-semibold mb-3"
            style={{ minHeight: '44px' }}
            disabled={loading || demoLoading}
          >
            {loading ? (
              <span className="spinner-border spinner-border-sm"></span>
            ) : (
              'Sign In'
            )}
          </button>
        </form>

        <div className="d-flex align-items-center gap-2 my-3">
          <hr className="flex-grow-1 m-0" style={{ borderColor: 'rgba(255,255,255,0.1)' }} />
          <span className="small text-muted" style={{ fontSize: '0.72rem', letterSpacing: '0.06em' }}>OR</span>
          <hr className="flex-grow-1 m-0" style={{ borderColor: 'rgba(255,255,255,0.1)' }} />
        </div>

        <button
          type="button"
          className="btn btn-outline-success w-100 py-2 fw-semibold d-flex align-items-center justify-content-center gap-2 mb-4"
          style={{ minHeight: '44px' }}
          onClick={handleDemoLogin}
          disabled={demoLoading || loading}
        >
          {demoLoading ? (
            <>
              <span className="spinner-border spinner-border-sm"></span>
              <span>Entering Demo Mode...</span>
            </>
          ) : (
            <>
              <i className="bi bi-play-circle"></i>
              <span>Continue as Demo User</span>
            </>
          )}
        </button>

        <div className="text-center small text-muted">
          Don't have an account?{' '}
          <Link to="/register" className="fw-semibold text-primary text-decoration-none">
            Create an account
          </Link>
        </div>
      </div>
    </div>
  );
};

export default Login;
