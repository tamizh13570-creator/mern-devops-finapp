import React, { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import api from '../../utils/api';
import { getCurrentMonthYear, getMonthName } from '../../utils/helpers';
import BudgetModal from './BudgetModal';

const BudgetList = () => {
  const [budgets, setBudgets] = useState([]);
  const [loading, setLoading] = useState(true);
  const [monthYear, setMonthYear] = useState(getCurrentMonthYear());
  const [modalOpen, setModalOpen] = useState(false);
  const [selectedBudget, setSelectedBudget] = useState(null);

  const fetchBudgets = useCallback(async () => {
    setLoading(true);
    try {
      const res = await api.get(`/budgets?monthYear=${monthYear}`);
      setBudgets(res.data.data || []);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  }, [monthYear]);

  useEffect(() => {
    fetchBudgets();
  }, [fetchBudgets]);

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this budget?')) return;
    try {
      await api.delete(`/budgets/${id}`);
      fetchBudgets();
    } catch (err) {
      alert('Failed to delete budget');
    }
  };

  const totalBudget = budgets.reduce((acc, b) => acc + (b.budgetAmount || 0), 0);
  const totalSpent = budgets.reduce((acc, b) => acc + (b.spent || 0), 0);
  const overallPercentage = totalBudget > 0 ? Math.round((totalSpent / totalBudget) * 100) : 0;

  return (
    <div>
      <div className="d-flex flex-column flex-md-row justify-content-between align-items-md-center gap-3 mb-4">
        <div>
          <h2 className="page-title">Monthly Budgets &amp; Alerts</h2>
          <p className="page-subtitle">Set spending guardrails with automatic threshold alerts</p>
        </div>

        <div className="d-flex align-items-center gap-2 flex-wrap">
          <Link
            to={`/reports?monthYear=${monthYear}`}
            className="btn btn-light fw-semibold d-flex align-items-center gap-2"
          >
            <i className="bi bi-file-earmark-arrow-down"></i>
            <span className="d-none d-sm-inline">Export</span>
          </Link>

          <input
            type="month"
            className="form-control fw-semibold mono-num"
            style={{ width: '165px' }}
            value={monthYear}
            onChange={(e) => setMonthYear(e.target.value)}
          />

          <button
            type="button"
            className="btn btn-primary fw-semibold d-flex align-items-center gap-2"
            onClick={() => {
              setSelectedBudget(null);
              setModalOpen(true);
            }}
          >
            <i className="bi bi-plus-lg"></i>
            <span>Set Budget</span>
          </button>
        </div>
      </div>

      {/* Overview Progress Card */}
      <div className="fin-card mb-4">
        <div className="row align-items-center g-3">
          <div className="col-12 col-md-4">
            <div className="kpi-label mb-1">Overall Budget Status</div>
            <div className="fs-4 fw-bold text-dark mono-num">
              ₹{totalSpent.toLocaleString('en-IN')}{' '}
              <span className="fs-6 fw-normal text-muted">/ ₹{totalBudget.toLocaleString('en-IN')}</span>
            </div>
          </div>
          <div className="col-12 col-md-5">
            <div className="d-flex justify-content-between small fw-semibold mb-1 mono-num">
              <span>{overallPercentage}% Utilized</span>
              <span className={overallPercentage > 100 ? 'text-danger' : 'text-success'}>
                {overallPercentage > 100
                  ? 'Over Budget'
                  : `₹${Math.max(0, totalBudget - totalSpent).toLocaleString('en-IN')} Left`}
              </span>
            </div>
            <div className="progress" style={{ height: '8px' }}>
              <div
                className={`progress-bar ${
                  overallPercentage > 100 ? 'bg-danger' : overallPercentage > 80 ? 'bg-warning' : 'bg-success'
                }`}
                style={{ width: `${Math.min(overallPercentage, 100)}%` }}
              ></div>
            </div>
          </div>
          <div className="col-12 col-md-3 text-md-end">
            <span className="ledger-pill mono-num">{budgets.length} Categories Configured</span>
          </div>
        </div>
      </div>

      {/* Budgets Grid */}
      {loading ? (
        <div className="text-center py-5">
          <div className="spinner-border text-light" role="status"></div>
        </div>
      ) : budgets.length === 0 ? (
        <div className="fin-card text-center py-5 text-muted">
          <i className="bi bi-pie-chart fs-1 opacity-50 mb-2 d-block"></i>
          <h6 className="fw-bold text-dark">No budgets configured for {getMonthName(monthYear)}</h6>
          <p className="mb-3 small">Set monthly caps on categories like Food, Rent, or Shopping.</p>
          <button
            type="button"
            className="btn btn-primary px-4"
            onClick={() => {
              setSelectedBudget(null);
              setModalOpen(true);
            }}
          >
            Create Category Budget
          </button>
        </div>
      ) : (
        <div className="row g-3">
          {budgets.map((b) => (
            <div key={b._id} className="col-12 col-md-6 col-xl-4">
              <div className="fin-card h-100 mb-0">
                <div className="d-flex justify-content-between align-items-center mb-3">
                  <div className="d-flex align-items-center gap-2">
                    <span className="fs-4">{b.category?.icon || '•'}</span>
                    <div>
                      <h6 className="fw-bold mb-0 text-dark">{b.category?.name || 'Category'}</h6>
                      <span className="text-muted mono-num" style={{ fontSize: '0.72rem' }}>
                        Alert at {b.alertAt}%
                      </span>
                    </div>
                  </div>
                  <button
                    type="button"
                    className="btn btn-sm btn-outline-danger"
                    onClick={() => handleDelete(b._id)}
                    title="Delete budget"
                  >
                    <i className="bi bi-trash"></i>
                  </button>
                </div>

                <div className="d-flex justify-content-between align-items-baseline mb-2 mono-num">
                  <div className="fs-4 fw-bold text-dark">₹{b.spent.toLocaleString('en-IN')}</div>
                  <div className="small text-muted">
                    Cap: <strong>₹{b.budgetAmount.toLocaleString('en-IN')}</strong>
                  </div>
                </div>

                <div className="progress mb-2">
                  <div
                    className={`progress-bar ${
                      b.status === 'exceeded' ? 'bg-danger' : b.status === 'warning' ? 'bg-warning' : 'bg-success'
                    }`}
                    style={{ width: `${Math.min(b.percentage, 100)}%` }}
                  ></div>
                </div>

                <div className="d-flex justify-content-between align-items-center small">
                  <span
                    className={`fw-semibold ${
                      b.status === 'exceeded' ? 'text-danger' : b.status === 'warning' ? 'text-warning' : 'text-success'
                    }`}
                  >
                    {b.status === 'exceeded'
                      ? `Over by ₹${(b.spent - b.budgetAmount).toLocaleString('en-IN')}`
                      : `₹${b.remaining.toLocaleString('en-IN')} left`}
                  </span>
                  <span className="ledger-pill mono-num">{b.percentage}% used</span>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      <BudgetModal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        onSuccess={fetchBudgets}
        initialBudget={selectedBudget}
        defaultMonthYear={monthYear}
      />
    </div>
  );
};

export default BudgetList;
