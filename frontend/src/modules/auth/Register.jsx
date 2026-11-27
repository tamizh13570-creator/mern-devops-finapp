import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';

const Register = () => {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    confirmPassword: '',
  });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const { register } = useAuth();
  const navigate = useNavigate();

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (formData.password !== formData.confirmPassword) {
      return setError('Passwords do not match');
    }

    setLoading(true);
    try {
      const response = await register({
        name: formData.name,
        email: formData.email,
        password: formData.password,
      });
      const generatedOtp = response.otp || response.data?.otp;
      navigate('/verify-otp', { state: { email: formData.email, otp: generatedOtp } });
    } catch (err) {
      const msg = err.response?.data?.message || err.response?.data?.errors?.[0]?.msg || 'Registration failed';
      setError(msg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="d-flex align-items-start align-items-sm-center justify-content-center min-vh-100 p-3">
      <div
        className="card p-4 p-md-5"
        style={{ width: '100%', maxWidth: '460px' }}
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
            <i className="bi bi-person-plus text-primary"></i> New Account
          </span>
        </div>

        <div className="mb-4">
          <h3 className="fw-bold mb-1" style={{ letterSpacing: '-0.025em' }}>Create account</h3>
          <p className="text-muted small mb-0">Set up your personal finance ledger</p>
        </div>

        {error && (
          <div className="alert alert-danger py-2 small d-flex align-items-center gap-2 mb-3" role="alert">
            <i className="bi bi-exclamation-triangle-fill"></i>
            <div>{error}</div>
          </div>
        )}

        <form onSubmit={handleSubmit}>
          <div className="mb-3">
            <label className="form-label small fw-semibold">Full Name</label>
            <input
              type="text"
              name="name"
              className="form-control"
              placeholder="e.g. John Doe"
              value={formData.name}
              onChange={handleChange}
              required
              style={{ fontSize: '15px' }}
            />
          </div>

          <div className="mb-3">
            <label className="form-label small fw-semibold">Email Address</label>
            <input
              type="email"
              name="email"
              className="form-control"
              placeholder="name@example.com"
              value={formData.email}
              onChange={handleChange}
              required
              style={{ fontSize: '15px' }}
            />
          </div>

          <div className="row mb-4">
            <div className="col-md-6 mb-3 mb-md-0">
              <label className="form-label small fw-semibold">Password</label>
              <input
                type="password"
                name="password"
                className="form-control"
                placeholder="Min 6 chars"
                value={formData.password}
                onChange={handleChange}
                required
                minLength={6}
                style={{ fontSize: '15px' }}
              />
            </div>
            <div className="col-md-6">
              <label className="form-label small fw-semibold">Confirm Password</label>
              <input
                type="password"
                name="confirmPassword"
                className="form-control"
                placeholder="Repeat password"
                value={formData.confirmPassword}
                onChange={handleChange}
                required
                minLength={6}
                style={{ fontSize: '15px' }}
              />
            </div>
          </div>

          <button
            type="submit"
            className="btn btn-primary w-100 py-2 fw-semibold mb-3"
            disabled={loading}
            style={{ minHeight: '44px' }}
          >
            {loading ? <span className="spinner-border spinner-border-sm"></span> : 'Continue with OTP'}
          </button>
        </form>

        <div className="text-center small text-muted">
          Already have an account?{' '}
          <Link to="/login" className="fw-semibold text-primary text-decoration-none">
            Sign In
          </Link>
        </div>
      </div>
    </div>
  );
};

export default Register;
