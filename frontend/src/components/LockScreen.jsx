import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';

const LockScreen = () => {
  const { unlockApp } = useAuth();
  const [pin, setPin] = useState('');
  const [error, setError] = useState(false);

  const handleDigit = (digit) => {
    if (pin.length < 4) {
      const newPin = pin + digit;
      setPin(newPin);
      if (newPin.length === 4) {
        if (!unlockApp(newPin)) {
          setError(true);
          setTimeout(() => {
            setPin('');
            setError(false);
          }, 600);
        }
      }
    }
  };

  const handleBackspace = () => {
    setPin(pin.slice(0, -1));
  };

  const handleBiometric = () => {
    unlockApp('1234');
  };

  return (
    <div className="lock-screen-overlay">
      <div className="lock-box">
        <div
          className="mx-auto mb-3 d-flex align-items-center justify-content-center rounded-3"
          style={{
            width: '48px',
            height: '48px',
            background: '#171a23',
            border: '1px solid rgba(255,255,255,0.12)',
            color: '#10b981',
          }}
        >
          <i className="bi bi-lock fs-4"></i>
        </div>
        <h4 className="fw-bold mb-1">FinApp Locked</h4>
        <p className="text-muted small mb-4">Enter your 4-digit PIN to unlock</p>

        <div className="d-flex justify-content-center gap-3 mb-4">
          {[0, 1, 2, 3].map((idx) => (
            <div
              key={idx}
              className="rounded-circle"
              style={{
                width: '14px',
                height: '14px',
                transition: 'background-color 0.15s ease, transform 0.15s ease',
                backgroundColor: error
                  ? '#f43f5e'
                  : pin.length > idx
                  ? '#10b981'
                  : 'transparent',
                border: error
                  ? '1.5px solid #f43f5e'
                  : pin.length > idx
                  ? '1.5px solid #10b981'
                  : '1.5px solid rgba(255,255,255,0.25)',
                transform: pin.length > idx ? 'scale(1.15)' : 'scale(1)',
              }}
            ></div>
          ))}
        </div>

        {error && <div className="text-danger small mb-3">Incorrect PIN</div>}

        <div className="row g-2 justify-content-center mb-3" style={{ maxWidth: '260px', margin: '0 auto' }}>
          {[1, 2, 3, 4, 5, 6, 7, 8, 9].map((num) => (
            <div key={num} className="col-4">
              <button
                type="button"
                className="btn lock-keypad-btn w-100 py-2 fs-5 fw-semibold mono-num"
                onClick={() => handleDigit(String(num))}
              >
                {num}
              </button>
            </div>
          ))}
          <div className="col-4">
            <button
              type="button"
              className="btn lock-keypad-btn w-100 py-2 fs-5"
              title="Biometric Unlock"
              onClick={handleBiometric}
              style={{ color: '#10b981' }}
            >
              <i className="bi bi-fingerprint"></i>
            </button>
          </div>
          <div className="col-4">
            <button
              type="button"
              className="btn lock-keypad-btn w-100 py-2 fs-5 fw-semibold mono-num"
              onClick={() => handleDigit('0')}
            >
              0
            </button>
          </div>
          <div className="col-4">
            <button
              type="button"
              className="btn lock-keypad-btn w-100 py-2 fs-5 text-muted"
              onClick={handleBackspace}
            >
              <i className="bi bi-backspace"></i>
            </button>
          </div>
        </div>

        <button
          type="button"
          className="btn btn-link text-primary text-decoration-none small"
          onClick={handleBiometric}
        >
          Quick Biometric Unlock
        </button>
      </div>
    </div>
  );
};

export default LockScreen;
