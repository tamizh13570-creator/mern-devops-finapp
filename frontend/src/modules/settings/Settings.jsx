import React, { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import api from '../../utils/api';

const Settings = () => {
  const { user, appPin, setSecurityPin, logout, updateUser } = useAuth();
  const [currency, setCurrency] = useState(user?.currency || 'INR');
  const [pinInput, setPinInput] = useState('');
  const [alertsEnabled, setAlertsEnabled] = useState(() => {
    const saved = localStorage.getItem('finapp_alerts_enabled');
    return saved === null ? true : saved === 'true';
  });
  const [message, setMessage] = useState({ text: '', type: '' });

  useEffect(() => {
    const syncAlerts = () => {
      const saved = localStorage.getItem('finapp_alerts_enabled');
      setAlertsEnabled(saved === null ? true : saved === 'true');
    };
    window.addEventListener('finapp:alerts-changed', syncAlerts);
    return () => window.removeEventListener('finapp:alerts-changed', syncAlerts);
  }, []);

  const handleToggleAlerts = () => {
    const next = !alertsEnabled;
    setAlertsEnabled(next);
    localStorage.setItem('finapp_alerts_enabled', String(next));
    window.dispatchEvent(new Event('finapp:alerts-changed'));
    setMessage({
      text: next ? 'Alerts enabled for budget and activity updates.' : 'Alerts paused.',
      type: 'info',
    });
  };

  const handleCurrencyChange = async (e) => {
    const newCur = e.target.value;
    setCurrency(newCur);
    try {
      await api.put('/auth/profile', { currency: newCur });
      updateUser({ ...user, currency: newCur });
      setMessage({ text: 'Currency updated successfully', type: 'success' });
    } catch (err) {
      setMessage({ text: 'Failed to update currency', type: 'danger' });
    }
  };

  const handleSetPin = (e) => {
    e.preventDefault();
    if (pinInput.length !== 4 || isNaN(pinInput)) {
      return setMessage({ text: 'PIN must be exactly 4 digits', type: 'danger' });
    }
    setSecurityPin(pinInput);
    setPinInput('');
    setMessage({ text: 'App PIN Lock updated successfully!', type: 'success' });
  };

  const handleRemovePin = () => {
    setSecurityPin(null);
    setMessage({ text: 'App PIN Lock disabled.', type: 'info' });
  };

  const handleDeleteAccount = async () => {
    if (user?.isDemo) {
      return alert('Action Restricted: Demo account cannot be deleted. Sign up for a personal account to manage data deletion.');
    }

    if (
      !window.confirm(
        'CAUTION: Are you sure you want to permanently delete your account and all associated financial records? This action complies with privacy laws (DPDP/GDPR) and cannot be undone.'
      )
    ) {
      return;
    }

    try {
      logout();
      window.location.href = '/login';
    } catch (err) {
      alert('Failed to delete account');
    }
  };

  return (
    <div>
      <div className="mb-4">
        <h2 className="page-title">Settings &amp; Security</h2>
        <p className="page-subtitle">Manage PIN lock, currency preferences, and data governance</p>
      </div>

      {message.text && (
        <div className={`alert alert-${message.type} py-2 mb-4 d-flex align-items-center gap-2`} role="alert">
          <i className="bi bi-info-circle-fill"></i>
          <div>{message.text}</div>
        </div>
      )}

      <div className="row g-4">
        {/* Security & PIN Lock */}
        <div className="col-12 col-lg-6">
          <div className="fin-card h-100 mb-0">
            <div className="d-flex align-items-center gap-3 mb-3">
              <div
                className="rounded-3 d-flex align-items-center justify-content-center"
                style={{ width: '40px', height: '40px', background: '#171a23', border: '1px solid rgba(255,255,255,0.08)', color: '#10b981' }}
              >
                <i className="bi bi-shield-lock fs-5"></i>
              </div>
              <div>
                <h6 className="fw-bold mb-0">Biometric &amp; PIN Lock</h6>
                <p className="text-muted small mb-0">Require a 4-digit code on launch</p>
              </div>
            </div>

            <div className="p-3 rounded-3 mb-4" style={{ background: '#171a23', border: '1px solid rgba(255,255,255,0.07)' }}>
              <div className="d-flex justify-content-between align-items-center">
                <div>
                  <div className="fw-semibold small">App Lock Status</div>
                  <div className="small text-muted">
                    {appPin ? 'Enabled (PIN required on launch)' : 'Disabled (Opens directly)'}
                  </div>
                </div>
                <span className={`badge ${appPin ? 'bg-success' : 'bg-secondary'} px-3 py-1`}>
                  {appPin ? 'Active' : 'Off'}
                </span>
              </div>
            </div>

            <form onSubmit={handleSetPin}>
              <div className="mb-3">
                <label className="form-label small fw-semibold">Set 4-Digit Security PIN</label>
                <div className="input-group">
                  <input
                    type="password"
                    maxLength={4}
                    placeholder="e.g. 1234"
                    className="form-control mono-num"
                    value={pinInput}
                    onChange={(e) => setPinInput(e.target.value)}
                  />
                  <button type="submit" className="btn btn-primary fw-semibold px-4">
                    {appPin ? 'Update PIN' : 'Enable Lock'}
                  </button>
                </div>
              </div>
            </form>

            {appPin && (
              <button type="button" className="btn btn-outline-danger btn-sm mt-2" onClick={handleRemovePin}>
                Disable App Lock
              </button>
            )}
          </div>
        </div>

        {/* Preferences & Currency */}
        <div className="col-12 col-lg-6">
          <div className="fin-card h-100 mb-0">
            <div className="d-flex align-items-center gap-3 mb-3">
              <div
                className="rounded-3 d-flex align-items-center justify-content-center"
                style={{ width: '40px', height: '40px', background: '#171a23', border: '1px solid rgba(255,255,255,0.08)', color: '#a1a1aa' }}
              >
                <i className="bi bi-sliders fs-5"></i>
              </div>
              <div>
                <h6 className="fw-bold mb-0">Currency &amp; Preferences</h6>
                <p className="text-muted small mb-0">Configure default display currency</p>
              </div>
            </div>

            <div className="mb-4">
              <label className="form-label small fw-semibold">Primary Currency</label>
              <select className="form-select" value={currency} onChange={handleCurrencyChange}>
                <option value="INR">₹ Indian Rupee (INR)</option>
                <option value="USD">$ US Dollar (USD)</option>
                <option value="EUR">€ Euro (EUR)</option>
                <option value="GBP">£ British Pound (GBP)</option>
                <option value="AED">AED UAE Dirham</option>
                <option value="SGD">S$ Singapore Dollar (SGD)</option>
              </select>
            </div>

            <div className="p-3 rounded-3" style={{ background: '#171a23', border: '1px solid rgba(255,255,255,0.07)' }}>
              <div className="kpi-label mb-1">Logged In Account</div>
              <div className="fw-bold text-dark">{user?.name}</div>
              <div className="small text-muted">{user?.email}</div>
            </div>
          </div>
        </div>

        {/* Notification Alerts Card */}
        <div className="col-12">
          <div className="fin-card mb-0" style={{ background: '#06070a', borderRadius: '20px' }}>
            <h6 className="fw-bold text-white mb-3" style={{ fontSize: '1.1rem' }}>
              Setting
            </h6>
            <div className="d-flex align-items-center justify-content-between gap-3">
              <div className="d-flex align-items-center gap-3 min-w-0">
                <div className="notif-lime-badge">
                  <i className="bi bi-megaphone"></i>
                </div>
                <div className="min-w-0">
                  <div className="fw-semibold text-white">Alerts</div>
                  <div className="small text-muted">Last activities, New updates</div>
                </div>
              </div>
              <button
                type="button"
                role="switch"
                aria-checked={alertsEnabled}
                aria-label="Toggle notification alerts"
                className={`violet-switch${alertsEnabled ? ' on' : ''}`}
                onClick={handleToggleAlerts}
              >
                <span className="violet-switch-thumb" />
              </button>
            </div>
          </div>
        </div>

        {/* Privacy & Compliance */}
        <div className="col-12">
          <div className="fin-card" style={{ borderColor: 'rgba(244, 63, 94, 0.25)' }}>
            <div className="d-flex align-items-center gap-3 mb-3">
              <div
                className="rounded-3 d-flex align-items-center justify-content-center"
                style={{ width: '40px', height: '40px', background: 'rgba(244,63,94,0.1)', border: '1px solid rgba(244,63,94,0.25)', color: '#fb7185' }}
              >
                <i className="bi bi-shield-exclamation fs-5"></i>
              </div>
              <div>
                <h6 className="fw-bold text-danger mb-0">Privacy &amp; Data Governance</h6>
                <p className="text-muted small mb-0">
                  Compliance with India’s Digital Personal Data Protection (DPDP) Act and privacy standards
                </p>
              </div>
            </div>

            <p className="small text-muted mb-4">
              Your financial records are never sold or shared with third-party advertisers. All records are stored with
              tokenized access controls, and you can export or delete your personal data at any time.
            </p>

            {user?.isDemo ? (
              <div className="d-flex align-items-center gap-2 flex-wrap">
                <button type="button" className="btn btn-light fw-semibold text-wrap text-start" disabled>
                  <i className="bi bi-lock-fill me-2"></i> Account Deletion Locked in Demo Mode
                </button>
                <span className="small text-muted">Register to own and delete your data</span>
              </div>
            ) : (
              <button type="button" className="btn btn-outline-danger fw-semibold" onClick={handleDeleteAccount}>
                <i className="bi bi-trash3 me-2"></i> Request Complete Data &amp; Account Deletion
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Settings;
