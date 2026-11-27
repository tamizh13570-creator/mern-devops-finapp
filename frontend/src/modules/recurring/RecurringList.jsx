import React, { useState, useEffect } from 'react';
import api from '../../utils/api';
import { formatDate } from '../../utils/helpers';
import { FREQUENCIES } from '../../utils/constants';

const RecurringList = () => {
  const [items, setItems] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showAddModal, setShowAddModal] = useState(false);
  const [formData, setFormData] = useState({
    type: 'expense',
    amount: '',
    category: '',
    source: 'Salary',
    frequency: 'monthly',
    startDate: new Date().toISOString().split('T')[0],
    note: '',
    paymentMethod: 'upi',
  });
  const [processing, setProcessing] = useState(false);

  useEffect(() => {
    fetchItems();
    fetchCategories();
  }, []);

  const fetchItems = async () => {
    setLoading(true);
    try {
      const res = await api.get('/recurring');
      setItems(res.data.data || []);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const fetchCategories = async () => {
    try {
      const res = await api.get('/categories?type=expense');
      setCategories(res.data.data || []);
      if (res.data.data?.length) {
        setFormData((prev) => ({ ...prev, category: res.data.data[0]._id }));
      }
    } catch (err) {}
  };

  const handleToggle = async (id) => {
    try {
      await api.patch(`/recurring/${id}/toggle`);
      fetchItems();
    } catch (err) {
      alert('Failed to update status');
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this recurring rule?')) return;
    try {
      await api.delete(`/recurring/${id}`);
      fetchItems();
    } catch (err) {
      alert('Failed to delete');
    }
  };

  const handleProcessDue = async () => {
    setProcessing(true);
    try {
      const res = await api.post('/recurring/process');
      alert(res.data.message || 'Due transactions processed!');
      fetchItems();
    } catch (err) {
      alert('Failed to process recurring transactions');
    } finally {
      setProcessing(false);
    }
  };

  const handleCreate = async (e) => {
    e.preventDefault();
    if (!formData.amount || parseFloat(formData.amount) <= 0) {
      return alert('Enter a valid amount');
    }

    try {
      await api.post('/recurring', formData);
      setShowAddModal(false);
      setFormData({
        type: 'expense',
        amount: '',
        category: categories[0]?._id || '',
        source: 'Salary',
        frequency: 'monthly',
        startDate: new Date().toISOString().split('T')[0],
        note: '',
        paymentMethod: 'upi',
      });
      fetchItems();
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to create recurring rule');
    }
  };

  return (
    <div>
      <div className="d-flex flex-column flex-md-row justify-content-between align-items-md-center gap-3 mb-4">
        <div>
          <h2 className="page-title">Recurring Bills &amp; Subscriptions</h2>
          <p className="page-subtitle">Automate repeat entries like rent, subscriptions, and salary</p>
        </div>

        <div className="d-flex align-items-center gap-2 flex-wrap">
          <button
            type="button"
            className="btn btn-light fw-semibold d-flex align-items-center gap-2"
            onClick={handleProcessDue}
            disabled={processing}
            title="Run due recurring transactions now"
          >
            <i className={`bi bi-arrow-repeat ${processing ? 'spin' : ''}`}></i>
            <span>Process Due</span>
          </button>

          <button
            type="button"
            className="btn btn-primary fw-semibold d-flex align-items-center gap-2"
            onClick={() => setShowAddModal(true)}
          >
            <i className="bi bi-plus-lg"></i>
            <span>New Rule</span>
          </button>
        </div>
      </div>

      <div className="fin-card">
        {loading ? (
          <div className="text-center py-5">
            <div className="spinner-border text-light" role="status"></div>
          </div>
        ) : items.length === 0 ? (
          <div className="text-center py-5 text-muted">
            <i className="bi bi-arrow-repeat fs-1 opacity-50 mb-2 d-block"></i>
            <h6 className="fw-bold text-dark">No recurring transactions yet</h6>
            <p className="mb-3 small">Schedule monthly rent, subscriptions, or salary rules.</p>
            <button type="button" className="btn btn-primary px-4" onClick={() => setShowAddModal(true)}>
              Add First Recurring Item
            </button>
          </div>
        ) : (
          <>
            <div className="d-none d-md-block">
              <div className="table-responsive">
                <table className="ledger-table">
                  <thead>
                    <tr>
                      <th>Description</th>
                      <th>Type</th>
                      <th>Frequency</th>
                      <th>Next Due</th>
                      <th>Status</th>
                      <th className="text-end">Amount</th>
                      <th className="text-end">Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {items.map((it) => (
                      <tr key={it._id}>
                        <td>
                          <div className="d-flex align-items-center gap-2">
                            <span>{it.category?.icon || (it.type === 'income' ? '↗' : '↻')}</span>
                            <div>
                              <div className="fw-semibold text-dark">{it.note || it.category?.name || it.source}</div>
                              <div className="small text-muted text-capitalize">{it.paymentMethod}</div>
                            </div>
                          </div>
                        </td>
                        <td>
                          <span className={`badge ${it.type === 'income' ? 'bg-success' : 'bg-danger'} text-capitalize`}>
                            {it.type}
                          </span>
                        </td>
                        <td>
                          <span className="ledger-pill text-capitalize">{it.frequency}</span>
                        </td>
                        <td className="small mono-num text-muted">{formatDate(it.nextDueDate)}</td>
                        <td>
                          <button
                            type="button"
                            className={`btn btn-sm px-3 fw-semibold ${
                              it.isActive ? 'btn-outline-success' : 'btn-light'
                            }`}
                            onClick={() => handleToggle(it._id)}
                          >
                            {it.isActive ? 'Active' : 'Paused'}
                          </button>
                        </td>
                        <td className={`text-end fw-bold mono-num ${it.type === 'income' ? 'text-success' : 'text-danger'}`}>
                          {it.type === 'income' ? '+' : '-'}₹{it.amountInRupees?.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                        </td>
                        <td className="text-end">
                          <button
                            type="button"
                            className="btn btn-sm btn-outline-danger"
                            onClick={() => handleDelete(it._id)}
                          >
                            <i className="bi bi-trash"></i>
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            <div className="d-md-none d-flex flex-column gap-2">
              {items.map((it) => (
                <div key={it._id} className="mobile-record-card">
                  <div className="d-flex justify-content-between align-items-start gap-2">
                    <div className="d-flex align-items-start gap-2 min-w-0">
                      <span className="fs-5">{it.category?.icon || '↻'}</span>
                      <div className="min-w-0">
                        <div className="fw-semibold text-dark small">{it.note || it.category?.name || it.source}</div>
                        <div className="text-muted mono-num" style={{ fontSize: '0.72rem' }}>
                          {it.frequency} · Due {formatDate(it.nextDueDate)}
                        </div>
                        <div className="d-flex gap-1 mt-1 flex-wrap">
                          <span className={`badge ${it.type === 'income' ? 'bg-success' : 'bg-danger'} text-capitalize`} style={{ fontSize: '0.62rem' }}>
                            {it.type}
                          </span>
                          <button
                            type="button"
                            className={`badge border-0 ${it.isActive ? 'bg-success' : 'bg-secondary'}`}
                            style={{ fontSize: '0.62rem', cursor: 'pointer' }}
                            onClick={() => handleToggle(it._id)}
                          >
                            {it.isActive ? 'Active' : 'Paused'}
                          </button>
                        </div>
                      </div>
                    </div>
                    <div className="d-flex flex-column align-items-end gap-2 flex-shrink-0">
                      <span className={`fw-bold small mono-num ${it.type === 'income' ? 'text-success' : 'text-danger'}`}>
                        {it.type === 'income' ? '+' : '-'}₹{it.amountInRupees?.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                      </span>
                      <button
                        type="button"
                        className="btn btn-sm btn-outline-danger p-1"
                        onClick={() => handleDelete(it._id)}
                        style={{ minHeight: '32px', minWidth: '32px' }}
                      >
                        <i className="bi bi-trash"></i>
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </>
        )}
      </div>

      {showAddModal && (
        <div className="modal show d-block" style={{ zIndex: 1060 }}>
          <div className="modal-dialog modal-dialog-centered">
            <div className="modal-content">
              <div className="modal-header border-0 pb-0 pt-4 px-4">
                <h5 className="modal-title fw-bold text-dark">Schedule Recurring Transaction</h5>
                <button type="button" className="btn-close" onClick={() => setShowAddModal(false)}></button>
              </div>

              <form onSubmit={handleCreate}>
                <div className="modal-body p-4">
                  <div className="mb-3">
                    <label className="form-label small fw-semibold">Type</label>
                    <div className="btn-group w-100" role="group">
                      <button
                        type="button"
                        className={`btn ${formData.type === 'expense' ? 'btn-danger' : 'btn-outline-danger'}`}
                        onClick={() => setFormData({ ...formData, type: 'expense' })}
                      >
                        Expense
                      </button>
                      <button
                        type="button"
                        className={`btn ${formData.type === 'income' ? 'btn-success' : 'btn-outline-success'}`}
                        onClick={() => setFormData({ ...formData, type: 'income' })}
                      >
                        Income
                      </button>
                    </div>
                  </div>

                  <div className="mb-3">
                    <label className="form-label small fw-semibold">Amount (INR)</label>
                    <input
                      type="number"
                      step="0.01"
                      className="form-control mono-num"
                      placeholder="e.g. 500"
                      value={formData.amount}
                      onChange={(e) => setFormData({ ...formData, amount: e.target.value })}
                      required
                    />
                  </div>

                  {formData.type === 'expense' && (
                    <div className="mb-3">
                      <label className="form-label small fw-semibold">Category</label>
                      <select
                        className="form-select"
                        value={formData.category}
                        onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                      >
                        {categories.map((c) => (
                          <option key={c._id} value={c._id}>
                            {c.icon} {c.name}
                          </option>
                        ))}
                      </select>
                    </div>
                  )}

                  <div className="row g-2 mb-3">
                    <div className="col-6">
                      <label className="form-label small fw-semibold">Frequency</label>
                      <select
                        className="form-select"
                        value={formData.frequency}
                        onChange={(e) => setFormData({ ...formData, frequency: e.target.value })}
                      >
                        {FREQUENCIES.map((f) => (
                          <option key={f.value} value={f.value}>
                            {f.label}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div className="col-6">
                      <label className="form-label small fw-semibold">Next / Start Date</label>
                      <input
                        type="date"
                        className="form-control mono-num"
                        value={formData.startDate}
                        onChange={(e) => setFormData({ ...formData, startDate: e.target.value })}
                        required
                      />
                    </div>
                  </div>

                  <div className="mb-1">
                    <label className="form-label small fw-semibold">Description</label>
                    <input
                      type="text"
                      className="form-control"
                      placeholder="e.g. Netflix, House Rent, Gym"
                      value={formData.note}
                      onChange={(e) => setFormData({ ...formData, note: e.target.value })}
                    />
                  </div>
                </div>

                <div className="modal-footer border-0 pt-0 pb-4 px-4">
                  <button type="button" className="btn btn-light px-4" onClick={() => setShowAddModal(false)}>
                    Cancel
                  </button>
                  <button type="submit" className="btn btn-primary px-4 fw-semibold">
                    Schedule Rule
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default RecurringList;
