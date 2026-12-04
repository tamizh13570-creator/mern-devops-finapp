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
  const [editingCat, setEditingCat] = useState(null);
  const [editColor, setEditColor] = useState('#10b981');
  const [editError, setEditError] = useState('');
  const [savingColor, setSavingColor] = useState(false);

  const emojiList = ['🍔', '🏠', '✈️', '🎬', '🏥', '🛍️', '🚗', '💡', '📚', '📦', '💰', '💻', '🏢', '📈', '🎁', '☕', '🎮', '🏋️', '⚡', '🐾'];
  const colorPresets = ['#10b981', '#38bdf8', '#6366f1', '#a855f7', '#ec4899', '#f43f5e', '#f97316', '#eab308', '#14b8a6', '#84cc16', '#4ECDC4', '#FF6B6B'];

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

  const openEditColorModal = (cat) => {
    setEditingCat(cat);
    setEditColor(cat.color || '#10b981');
    setEditError('');
  };

  const closeEditColorModal = () => {
    if (savingColor) return;
    setEditingCat(null);
    setEditError('');
  };

  const handleUpdateColor = async (e) => {
    e.preventDefault();
    if (!editingCat) return;
    if (!/^#[0-9a-fA-F]{6}$/.test(editColor)) {
      return setEditError('Please choose a valid hex colour (e.g. #10b981)');
    }

    setSavingColor(true);
    setEditError('');
    try {
      const res = await api.put(`/categories/${editingCat._id}`, { color: editColor });
      const updatedColor = res.data?.data?.color || editColor;
      setCategories((prev) =>
        prev.map((c) => (c._id === editingCat._id ? { ...c, color: updatedColor } : c))
      );
      setEditingCat(null);
    } catch (err) {
      setEditError(err.response?.data?.message || 'Failed to update category colour');
    } finally {
      setSavingColor(false);
    }
  };

  return (
    <div>
      <div className="d-flex flex-column flex-md-row justify-content-between align-items-md-center gap-3 mb-4">
        <div>
          <h2 className="page-title">Categories &amp; Tags</h2>
          <p className="page-subtitle">Organize expenses and income streams into structured categories</p>
        </div>

        <div className="d-flex align-items-center gap-2 flex-wrap">
          <select
            className="form-select fw-semibold"
            style={{ width: 'auto', minWidth: '145px', flex: '1 1 145px' }}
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
                      <span
                        className="d-inline-block rounded-circle flex-shrink-0"
                        style={{
                          width: '8px',
                          height: '8px',
                          backgroundColor: cat.color || '#10b981',
                        }}
                      ></span>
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

                <div className="d-inline-flex align-items-center gap-1 ms-2 flex-shrink-0">
                  <button
                    type="button"
                    className="btn btn-sm btn-light"
                    onClick={() => openEditColorModal(cat)}
                    title="Edit colour"
                    aria-label={`Edit colour for ${cat.name}`}
                  >
                    <i className="bi bi-pencil"></i>
                  </button>
                  {!cat.isDefault && (
                    <button
                      type="button"
                      className="btn btn-sm btn-outline-danger"
                      onClick={() => handleDelete(cat._id, cat.isDefault)}
                      title="Delete category"
                      aria-label={`Delete ${cat.name}`}
                    >
                      <i className="bi bi-trash"></i>
                    </button>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {editingCat && (
        <div className="modal show d-block" style={{ zIndex: 1060 }}>
          <div className="modal-dialog modal-dialog-centered">
            <div className="modal-content">
              <div className="modal-header border-0 pb-0 pt-4 px-4">
                <h5 className="modal-title fw-bold text-dark">Edit Category Colour</h5>
                <button
                  type="button"
                  className="btn-close"
                  onClick={closeEditColorModal}
                  aria-label="Close"
                ></button>
              </div>

              <form onSubmit={handleUpdateColor}>
                <div className="modal-body p-4">
                  {editError && (
                    <div className="alert alert-danger py-2 small mb-3">
                      <i className="bi bi-exclamation-circle me-1"></i> {editError}
                    </div>
                  )}

                  <div
                    className="fin-card p-3 mb-4 d-flex align-items-center justify-content-between"
                    style={{ borderLeft: `4px solid ${editColor}` }}
                  >
                    <div className="d-flex align-items-center gap-3 min-w-0">
                      <span className="fs-3">{editingCat.icon}</span>
                      <div className="min-w-0">
                        <div className="fw-bold text-dark text-truncate">{editingCat.name}</div>
                        <span className="ledger-pill text-capitalize" style={{ fontSize: '0.66rem' }}>
                          {editingCat.type}
                        </span>
                      </div>
                    </div>
                    <span className="ledger-pill mono-num">{editColor.toUpperCase()}</span>
                  </div>

                  <div className="mb-3">
                    <label className="form-label small fw-semibold">Pick a Colour</label>
                    <div className="d-flex align-items-center gap-2">
                      <input
                        type="color"
                        className="form-control form-control-color"
                        value={/^#[0-9a-fA-F]{6}$/.test(editColor) ? editColor : '#10b981'}
                        onChange={(e) => setEditColor(e.target.value)}
                        aria-label="Category colour picker"
                      />
                      <input
                        type="text"
                        className="form-control mono-num"
                        value={editColor}
                        onChange={(e) => setEditColor(e.target.value)}
                        placeholder="#10b981"
                        maxLength={7}
                        aria-label="Category colour hex code"
                      />
                    </div>
                  </div>

                  <div>
                    <div className="form-label small fw-semibold mb-2">Quick Swatches</div>
                    <div className="d-flex flex-wrap gap-2">
                      {colorPresets.map((preset) => {
                        const isSelected = editColor.toLowerCase() === preset.toLowerCase();
                        return (
                          <button
                            key={preset}
                            type="button"
                            onClick={() => setEditColor(preset)}
                            title={preset}
                            aria-label={`Select colour ${preset}`}
                            style={{
                              width: '28px',
                              height: '28px',
                              borderRadius: '8px',
                              backgroundColor: preset,
                              border: isSelected ? '2px solid #ffffff' : '1px solid rgba(255,255,255,0.2)',
                              boxShadow: isSelected ? '0 0 0 2px #10b981' : 'none',
                              cursor: 'pointer',
                            }}
                          />
                        );
                      })}
                    </div>
                  </div>
                </div>

                <div className="modal-footer border-0 pt-0 pb-4 px-4">
                  <button
                    type="button"
                    className="btn btn-light fw-semibold"
                    onClick={closeEditColorModal}
                    disabled={savingColor}
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="btn btn-primary fw-semibold"
                    disabled={savingColor}
                  >
                    {savingColor ? 'Saving...' : 'Save Colour'}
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

export default CategoryList;
