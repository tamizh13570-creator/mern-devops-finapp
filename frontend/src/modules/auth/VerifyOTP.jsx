import React, { useState, useEffect } from 'react';
import { useLocation, useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';

const VerifyOTP = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const { verifyOTP, resendOTP, getActiveOTP } = useAuth();

  const [email, setEmail] = useState(location.state?.email || '');
  const [currentOtp, setCurrentOtp] = useState(location.state?.otp || '');
  const [otp, setOtp] = useState(location.state?.otp || '');
  const [error, setError] = useState('');
  const [successMsg, setSuccessMsg] = useState('');
  const [loading, setLoading] = useState(false);
  const [resending, setResending] = useState(false);
  const [timer, setTimer] = useState(0);

  useEffect(() => {
    if (email && !currentOtp && getActiveOTP) {
      getActiveOTP(email).then((data) => {
        if (data && data.otp) {
          setCurrentOtp(data.otp);
          setOtp(data.otp);
        }
      });
    }
  }, [email, currentOtp, getActiveOTP]);

  useEffect(() => {
    let interval = null;
    if (timer > 0) {
      interval = setInterval(() => {
        setTimer((prev) => prev - 1);
      }, 1000);
    }
    return () => clearInterval(interval);
  }, [timer]);

  const handleGenerateNewOTP = async () => {
    if (!email) {
      return setError('Please enter your email to generate an OTP.');
    }

    setError('');
    setSuccessMsg('');
    setResending(true);

    try {
      const res = await resendOTP(email);
      const newOtp = res.otp || res.data?.otp;
      if (newOtp) {
        setCurrentOtp(newOtp);
        setOtp(newOtp);
      }
      setSuccessMsg(res.message || 'A new OTP has been generated.');
      setTimer(15);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to generate new OTP. Please try again.');
    } finally {
      setResending(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!email) {
      return setError('Please provide your email address.');
    }
    if (!otp || otp.trim().length !== 6) {
      return setError('Please enter a valid 6-digit OTP code.');
    }

    setError('');
    setSuccessMsg('');
    setLoading(true);

    try {
      await verifyOTP(email, otp.trim());
      navigate('/');
    } catch (err) {
      setError(err.response?.data?.message || 'Invalid or expired OTP. Please generate a new OTP.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="d-flex align-items-center justify-content-center min-vh-100 py-4 p-3">
      <div
        className="card p-4 p-md-5"
        style={{ width: '100%', maxWidth: '440px' }}
      >
        <div className="mb-4">
          <div className="ledger-pill mb-3">
            <i className="bi bi-envelope-check text-primary"></i> Verification
          </div>
          <h3 className="fw-bold mb-1" style={{ letterSpacing: '-0.025em' }}>Verify OTP</h3>
          <p className="text-muted small mb-0">
            Enter the 6-digit verification code sent to{' '}
            {email ? <strong className="text-dark">{email}</strong> : 'your registered email'}.
          </p>
        </div>

        {error && (
          <div className="alert alert-danger py-2 small d-flex align-items-center gap-2 mb-3" role="alert">
            <i className="bi bi-exclamation-triangle-fill"></i>
            <div>{error}</div>
          </div>
        )}

        {successMsg && (
          <div className="alert alert-success py-2 small d-flex align-items-center gap-2 mb-3" role="alert">
            <i className="bi bi-check-circle-fill"></i>
            <div>{successMsg}</div>
          </div>
        )}

        {currentOtp ? (
          <div
            className="p-3 mb-3 rounded-3"
            style={{
              background: '#171a23',
              border: '1px solid rgba(16, 185, 129, 0.35)',
            }}
          >
            <div className="d-flex align-items-center justify-content-between mb-2">
              <span className="small fw-semibold text-primary">Verification Code</span>
              <button
                type="button"
                className="btn btn-sm btn-outline-success py-1 px-2 fw-semibold"
                onClick={() => setOtp(currentOtp)}
              >
                Auto-fill
              </button>
            </div>
            <div className="d-flex align-items-center justify-content-between py-1">
              <span className="text-muted small">Code:</span>
              <strong className="fs-4 text-dark mono-num" style={{ letterSpacing: '6px' }}>
                {currentOtp}
              </strong>
            </div>
            <div className="text-muted mt-2" style={{ fontSize: '0.74rem' }}>
              Valid for 5 minutes. Click Auto-fill or enter the 6 digits below.
            </div>
          </div>
        ) : (
          <div className="alert alert-info py-2 px-3 small mb-3">
            <div className="d-flex align-items-center justify-content-between">
              <span>Need an OTP?</span>
              <button
                type="button"
                className="btn btn-sm btn-primary py-1 px-3 fw-semibold"
                onClick={handleGenerateNewOTP}
                disabled={resending}
              >
                {resending ? 'Generating...' : 'Generate OTP'}
              </button>
            </div>
          </div>
        )}

        <form onSubmit={handleSubmit}>
          {!location.state?.email && (
            <div className="mb-3">
              <label className="form-label small fw-semibold">Email Address</label>
              <input
                type="email"
                className="form-control"
                placeholder="name@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </div>
          )}

          <div className="mb-4">
            <label className="form-label small fw-semibold">6-Digit OTP</label>
            <input
              type="text"
              maxLength={6}
              className="form-control text-center fs-4 fw-bold mono-num"
              style={{ letterSpacing: '8px', minHeight: '54px' }}
              placeholder="000000"
              value={otp}
              onChange={(e) => setOtp(e.target.value.replace(/\D/g, ''))}
              required
              autoFocus
              inputMode="numeric"
              pattern="[0-9]*"
            />
          </div>

          <button
            type="submit"
            className="btn btn-primary w-100 py-2 fw-semibold mb-3"
            style={{ minHeight: '44px' }}
            disabled={loading}
          >
            {loading ? <span className="spinner-border spinner-border-sm"></span> : 'Verify & Continue'}
          </button>
        </form>

        <div className="d-flex justify-content-between align-items-center border-top pt-3 mt-1" style={{ borderColor: 'rgba(255,255,255,0.08) !important' }}>
          <span className="small text-muted">Need a fresh OTP?</span>
          <button
            type="button"
            className="btn btn-outline-secondary btn-sm px-3 fw-semibold"
            onClick={handleGenerateNewOTP}
            disabled={resending || timer > 0}
          >
            {resending ? 'Generating...' : timer > 0 ? `Resend (${timer}s)` : 'Generate New OTP'}
          </button>
        </div>

        <div className="text-center small text-muted mt-3">
          Back to{' '}
          <Link to="/login" className="fw-semibold text-primary text-decoration-none">
            Sign In
          </Link>
        </div>
      </div>
    </div>
  );
};

export default VerifyOTP;
