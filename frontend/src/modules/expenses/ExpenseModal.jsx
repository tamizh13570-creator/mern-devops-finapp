import React, { useState, useEffect, useCallback } from 'react';
import api from '../../utils/api';
import { PAYMENT_METHODS } from '../../utils/constants';

const ExpenseModal = ({ isOpen, onClose, onSuccess, initialExpense = null }) => {
  const [categories, setCategories] = useState([]);
  const [formData, setFormData] = useState({
    amount: '',
    category: '',
    date: new Date().toISOString().split('T')[0],
    paymentMethod: 'upi',
    note: '',
    tags: '',
  });
  const [receiptFile, setReceiptFile] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const fetchCategories = useCallback(async () => {
    try {
      const res = await api.get('/categories?type=expense');
      setCategories(res.data.data || []);
    } catch (err) {
      if (err.response?.status === 401) {
        setError('Session expired. Please log in again.');
      }
    }
  }, []);

  useEffect(() => {
    fetchCategories();
  }, [fetchCategories]);

  useEffect(() => {
    if (initialExpense) {
      setFormData({
        amount: initialExpense.amountInRupees || initialExpense.amount || '',
        category: initialExpense.category?._id || initialExpense.category || '',
        date: initialExpense.date ? new Date(initialExpense.date).toISOString().split('T')[0] : '',
        paymentMethod: initialExpense.paymentMethod || 'upi',
        note: initialExpense.note || '',
        tags: Array.isArray(initialExpense.tags) ? initialExpense.tags.join(', ') : '',
      });
    } else {
      setFormData({
        amount: '',
        category: categories[0]?._id || '',
        date: new Date().toISOString().split('T')[0],
        paymentMethod: 'upi',
        note: '',
        tags: '',
      });
      setReceiptFile(null);
    }
  }, [initialExpense, categories, isOpen]);

  if (!isOpen) return null;

  const quickAmounts = [100, 250, 500, 1000];
  const parsedTags = formData.tags
    ? formData.tags
        .split(',')
        .map((t) => t.trim())
        .filter(Boolean)
    : [];

  const handleAddQuickAmount = (delta) => {
    const current = parseFloat(formData.amount) || 0;
    const next = current + delta;
    setFormData({ ...formData, amount: String(next) });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.amount || parseFloat(formData.amount) <= 0) {
      return setError('Please enter a valid amount');
    }
    if (!formData.category) {
      return setError('Please select a category');
    }

    setLoading(true);
    setError('');

    try {
      const formPayload = new FormData();
      formPayload.append('amount', formData.amount);
      formPayload.append('category', formData.category);
      formPayload.append('date', formData.date);
      formPayload.append('paymentMethod', formData.paymentMethod);
      formPayload.append('note', formData.note);

      if (formData.tags) {
        const tagList = formData.tags.split(',').map((t) => t.trim()).filter(Boolean);
        tagList.forEach((t) => formPayload.append('tags[]', t));
      }

      if (receiptFile) {
        formPayload.append('receiptPhoto', receiptFile);
      }

      if (initialExpense?._id) {
        await api.put(`/expenses/${initialExpense._id}`, formPayload, {
          headers: { 'Content-Type': 'multipart/form-data' },
        });
      } else {
        await api.post('/expenses', formPayload, {
          headers: { 'Content-Type': 'multipart/form-data' },
        });
      }

      onSuccess();
      onClose();
    } catch (err) {
      if (err.response?.status === 401) {
        setError('Session expired. Please log in again — you will be redirected.');
      } else {
        setError(err.response?.data?.message || 'Failed to save expense');
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      className="modal show d-block"
      style={{ zIndex: 1060 }}
      onClick={(e) => {
        if (e.target === e.currentTarget && !loading) onClose();
      }}
    >
      <div className="modal-dialog modal-dialog-centered modal-dialog-scrollable expense-modal-dialog">
        <div className="modal-content">
          <div className="modal-header border-0 pb-2 pt-4 px-4 align-items-start">
            <div className="d-flex align-items-center gap-3">
              <div className="expense-modal-badge">
                <i className={`bi ${initialExpense ? 'bi-pencil-square' : 'bi-receipt-cutoff'}`}></i>
              </div>
              <div>
                <h5 className="modal-title fw-bold text-dark mb-0">
                  {initialExpense ? 'Edit Expense' : 'Log Expense'}
                </h5>
                <div className="small text-muted">
                  {initialExpense ? 'Update transaction details in your ledger' : 'Record a new spending entry'}
                </div>
              </div>
            </div>
            <button type="button" className="btn-close mt-1" onClick={onClose} aria-label="Close"></button>
          </div>

          <form onSubmit={handleSubmit}>
            <div className="modal-body px-4 pt-3 pb-4">
              {error && (
                <div className="alert alert-danger py-2 small mb-3">
                  <i className="bi bi-exclamation-circle me-1"></i> {error}
                </div>
              )}

              {/* Hero Amount Input */}
              <div className="expense-amount-box mb-3">
                <div className="d-flex justify-content-between align-items-center mb-1">
                  <label htmlFor="expense-amount-input" className="small fw-semibold text-muted mb-0">
                    Amount (INR)
                  </label>
                  {formData.amount && (
                    <button
                      type="button"
                      className="btn btn-link btn-sm p-0 text-muted text-decoration-none small"
                      onClick={() => setFormData({ ...formData, amount: '' })}
                    >
                      Clear
                    </button>
                  )}
                </div>

                <div className="d-flex align-items-baseline gap-2">
                  <span className="fs-3 fw-bold mono-num" style={{ color: 'var(--semantic-income)' }}>
                    ₹
                  </span>
                  <input
                    id="expense-amount-input"
                    type="number"
                    step="0.01"
                    min="0"
                    className="expense-amount-input mono-num"
                    placeholder="0.00"
                    value={formData.amount}
                    onChange={(e) => setFormData({ ...formData, amount: e.target.value })}
                    required
                    autoFocus
                  />
                </div>

                <div className="d-flex flex-wrap gap-1 mt-2 pt-2" style={{ borderTop: '1px solid var(--border-hairline)' }}>
                  {quickAmounts.map((amt) => (
                    <button
                      key={amt}
                      type="button"
                      className="amount-preset-btn mono-num"
                      onClick={() => handleAddQuickAmount(amt)}
                    >
                      +₹{amt.toLocaleString('en-IN')}
                    </button>
                  ))}
                </div>
              </div>

              {/* Category Chips */}
              <div className="mb-3">
                <div className="d-flex justify-content-between align-items-center mb-2">
                  <label className="form-label small fw-semibold mb-0">Category</label>
                  <span className="small text-muted">
                    {categories.find((c) => c._id === formData.category)?.name || 'Choose one'}
                  </span>
                </div>
                {categories.length === 0 ? (
                  <div className="small text-muted py-2">Loading categories...</div>
                ) : (
                  <div className="category-chip-grid" role="listbox" aria-label="Expense categories">
                    {categories.map((c) => {
                      const isActive = formData.category === c._id;
                      const catColor = c.color || '#10b981';
                      return (
                        <button
                          key={c._id}
                          type="button"
                          onClick={() => setFormData({ ...formData, category: c._id })}
                          className={`category-chip${isActive ? ' active' : ''}`}
                          style={
                            isActive
                              ? {
                                  borderColor: catColor,
                                  boxShadow: `0 0 0 1px ${catColor}40`,
                                  background: `${catColor}18`,
                                }
                              : undefined
                          }
                        >
                          <span
                            className="d-inline-block rounded-circle flex-shrink-0"
                            style={{ width: '7px', height: '7px', backgroundColor: catColor }}
                          ></span>
                          <span>{c.icon}</span>
                          <span>{c.name}</span>
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>

              {/* Payment Method Pills */}
              <div className="mb-3">
                <label className="form-label small fw-semibold mb-2">Payment Method</label>
                <div className="payment-pill-grid">
                  {PAYMENT_METHODS.map((m) => {
                    const isActive = formData.paymentMethod === m.value;
                    const shortLabel = m.label.split('/')[0].trim();
                    return (
                      <button
                        key={m.value}
                        type="button"
                        onClick={() => setFormData({ ...formData, paymentMethod: m.value })}
                        className={`payment-pill${isActive ? ' active' : ''}`}
                        title={m.label}
                      >
                        <span>{m.icon}</span>
                        <span className="text-truncate">{shortLabel}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Date & Note */}
              <div className="row g-2 mb-3">
                <div className="col-12 col-sm-5">
                  <label className="form-label small fw-semibold">Date</label>
                  <input
                    type="date"
                    className="form-control mono-num"
                    value={formData.date}
                    onChange={(e) => setFormData({ ...formData, date: e.target.value })}
                    required
                  />
                </div>
                <div className="col-12 col-sm-7">
                  <label className="form-label small fw-semibold">Note / Merchant</label>
                  <input
                    type="text"
                    className="form-control"
                    placeholder="e.g. Swiggy lunch, Uber cab"
                    value={formData.note}
                    onChange={(e) => setFormData({ ...formData, note: e.target.value })}
                  />
                </div>
              </div>

              {/* Receipt & Tags */}
              <div className="row g-2">
                <div className="col-12 col-sm-6">
                  <label className="form-label small fw-semibold">Receipt Photo</label>
                  <label className="receipt-dropzone mb-0">
                    <div className="d-flex align-items-center gap-2 min-w-0">
                      <i className="bi bi-paperclip text-muted"></i>
                      <span className="text-truncate">
                        {receiptFile ? receiptFile.name : 'Attach receipt image'}
                      </span>
                    </div>
                    {receiptFile ? (
                      <button
                        type="button"
                        className="btn btn-link btn-sm p-0 text-danger text-decoration-none"
                        onClick={(e) => {
                          e.preventDefault();
                          setReceiptFile(null);
                        }}
                        title="Remove file"
                        aria-label="Remove receipt"
                      >
                        <i className="bi bi-x-lg"></i>
                      </button>
                    ) : (
                      <span className="ledger-pill" style={{ fontSize: '0.65rem' }}>
                        Browse
                      </span>
                    )}
                    <input
                      type="file"
                      accept="image/*"
                      className="d-none"
                      onChange={(e) => setReceiptFile(e.target.files[0] || null)}
                    />
                  </label>
                </div>

                <div className="col-12 col-sm-6">
                  <label className="form-label small fw-semibold">Tags</label>
                  <input
                    type="text"
                    className="form-control"
                    placeholder="office, trip, food"
                    value={formData.tags}
                    onChange={(e) => setFormData({ ...formData, tags: e.target.value })}
                  />
                </div>
              </div>

              {parsedTags.length > 0 && (
                <div className="d-flex flex-wrap gap-1 mt-2">
                  {parsedTags.map((tag, i) => (
                    <span key={`${tag}-${i}`} className="ledger-pill mono-num" style={{ fontSize: '0.68rem' }}>
                      #{tag}
                    </span>
                  ))}
                </div>
              )}
            </div>

            <div
              className="modal-footer px-4 py-3 d-flex justify-content-between"
              style={{ borderTop: '1px solid var(--border-hairline)' }}
            >
              <button type="button" className="btn btn-light px-4 fw-semibold" onClick={onClose}>
                Cancel
              </button>
              <button type="submit" className="btn btn-primary px-4 fw-semibold d-flex align-items-center gap-2" disabled={loading}>
                {loading ? (
                  <span className="spinner-border spinner-border-sm"></span>
                ) : (
                  <>
                    <i className="bi bi-check2-circle"></i>
                    <span>{initialExpense ? 'Update Expense' : 'Save Expense'}</span>
                  </>
                )}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default ExpenseModal;
