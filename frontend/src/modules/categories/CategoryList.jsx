import React, { useState, useEffect, useCallback } from 'react';
import api from '../../utils/api';

const CategoryList = () => {
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filterType, setFilterType] = useState('all');
  const [newCat, setNewCat] = useState({
    name: '',
    icon: '🏷️',
    color: '#10b981',
    type: 'expense',
  });
  const [showAddForm, setShowAddForm] = useState(false);
  const [error, setError] = useState('');

  const emojiList = ['🍔', '🏠', '✈️', '🎬', '🏥', '🛍️', '🚗', '💡', '📚', '📦', '💰', '💻', '🏢', '📈', '🎁', '☕', '🎮', '🏋️', '⚡', '🐾'];

  const fetchCategories = useCallback(async () => {
    setLoading(true);
    try {
      const res = await api.get(`/categories?type=${filterType}`);
      setCategories(res.data.data || []);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  }, [filterType]);

  useEffect(() => {
    fetchCategories();
  }, [fetchCategories]);

  const handleCreate = async (e) => {
    e.preventDefault();
    if (!newCat.name.trim()) return setError('Category name is required');
    setError('');

    try {
      await api.post('/categories', newCat);
      setNewCat({ name: '', icon: '🏷️', color: '#10b981', type: 'expense' });
      setShowAddForm(false);
      fetchCategories();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to create category');
    }
  };

  const handleDelete = async (id, isDefault) => {
    if (isDefault) {
      return alert('Default system categories cannot be deleted.');
    }
    if (!window.confirm('Delete this custom category?')) return;
    try {
      await api.delete(`/categories/${id}`);
      fetchCategories();
    } catch (err) {
      alert('Failed to delete category');
    }
  };

  return (
    <div>
      <div className="d-flex flex-column flex-md-row justify-content-between align-items-md-center gap-3 mb-4">
        <div>
          <h2 className="page-title">Categories &amp; Tags</h2>
          <p className="page-subtitle">Organize expenses and income streams into structured categories</p>
        </div>

        <div className="d-flex align-items-center gap-2">
          <select
            className="form-select fw-semibold"
            style={{ width: '160px' }}
            value={filterType}
            onChange={(e) => setFilterType(e.target.value)}
          >
            <option value="all">All Types</option>
            <option value="expense">Expenses Only</option>
            <option value="income">Income Only</option>
          </select>

          <button
            type="button"
            className="btn btn-primary fw-semibold d-flex align-items-center gap-2"
            onClick={() => setShowAddForm(!showAddForm)}
          >
            <i className={`bi ${showAddForm ? 'bi-x-lg' : 'bi-plus-lg'}`}></i>
            <span>{showAddForm ? 'Cancel' : 'New Category'}</span>
          </button>
        </div>
      </div>

      {showAddForm && (
        <div className="fin-card mb-4">
          <h6 className="fw-bold mb-3">Add Custom Category</h6>
          {error && <div className="alert alert-danger py-2 small mb-3">{error}</div>}
          <form onSubmit={handleCreate}>
            <div className="row g-3 align-items-end">
              <div className="col-12 col-md-4">
                <label className="form-label small fw-semibold">Category Name</label>
                <input
                  type="text"
                  className="form-control"
                  placeholder="e.g. Pet Care, Gaming"
                  value={newCat.name}
                  onChange={(e) => setNewCat({ ...newCat, name: e.target.value })}
                  required
                />
              </div>

              <div className="col-6 col-md-2">
                <label className="form-label small fw-semibold">Type</label>
                <select
                  className="form-select"
                  value={newCat.type}
                  onChange={(e) => setNewCat({ ...newCat, type: e.target.value })}
                >
                  <option value="expense">Expense</option>
                  <option value="income">Income</option>
                  <option value="both">Both</option>
                </select>
              </div>

              <div className="col-6 col-md-2">
                <label className="form-label small fw-semibold">Icon</label>
                <select
                  className="form-select"
                  value={newCat.icon}
                  onChange={(e) => setNewCat({ ...newCat, icon: e.target.value })}
                >
                  {emojiList.map((em) => (
                    <option key={em} value={em}>
                      {em}
                    </option>
                  ))}
                </select>
              </div>

              <div className="col-6 col-md-2">
                <label className="form-label small fw-semibold">Color</label>
                <input
                  type="color"
                  className="form-control form-control-color w-100"
                  value={newCat.color}
                  onChange={(e) => setNewCat({ ...newCat, color: e.target.value })}
                />
              </div>

              <div className="col-6 col-md-2">
                <button type="submit" className="btn btn-primary w-100 fw-semibold">
                  Save
                </button>
              </div>
            </div>
          </form>
        </div>
      )}

      {loading ? (
        <div className="text-center py-5">
          <div className="spinner-border text-light" role="status"></div>
        </div>
      ) : (
        <div className="row g-3">
          {categories.map((cat) => (
            <div key={cat._id} className="col-12 col-sm-6 col-md-4 col-xl-3">
              <div
                className="fin-card h-100 mb-0 p-3 d-flex align-items-center justify-content-between"
                style={{ borderLeft: `3px solid ${cat.color || '#10b981'}` }}
              >
                <div className="d-flex align-items-center gap-3 min-w-0">
                  <span className="fs-3">{cat.icon}</span>
                  <div className="min-w-0">
                    <h6 className="fw-bold mb-1 text-dark text-truncate" style={{ fontSize: '0.92rem' }}>
                      {cat.name}
                    </h6>
                    <div className="d-flex gap-1 align-items-center">
                      <span className="ledger-pill text-capitalize" style={{ fontSize: '0.66rem' }}>
                        {cat.type}
                      </span>
                      {cat.isDefault && (
                        <span className="ledger-pill" style={{ fontSize: '0.66rem', color: '#34d399' }}>
                          Default
                        </span>
                      )}
                    </div>
                  </div>
                </div>

                {!cat.isDefault && (
                  <button
                    type="button"
                    className="btn btn-sm btn-outline-danger ms-2"
                    onClick={() => handleDelete(cat._id, cat.isDefault)}
                    title="Delete category"
                  >
                    <i className="bi bi-trash"></i>
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default CategoryList;
