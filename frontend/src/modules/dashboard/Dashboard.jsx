import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api from '../../utils/api';
import { formatCurrency, getCurrentMonthYear, getMonthName } from '../../utils/helpers';
import PieChart from '../../components/charts/PieChart';
import TrendChart from '../../components/charts/TrendChart';

const Dashboard = ({ onOpenQuickAdd }) => {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [monthYear, setMonthYear] = useState(getCurrentMonthYear());

  useEffect(() => {
    fetchDashboardData(monthYear);
  }, [monthYear]);

  const fetchDashboardData = async (mYear) => {
    setLoading(true);
    try {
      const res = await api.get(`/dashboard?monthYear=${mYear}`);
      setData(res.data.data);
    } catch (err) {
      console.error('Failed to load dashboard:', err);
    } finally {
      setLoading(false);
    }
  };

  if (loading && !data) {
    return (
      <div className="d-flex justify-content-center align-items-center" style={{ minHeight: '60vh' }}>
        <div className="spinner-border text-light" role="status"></div>
      </div>
    );
  }

  const summary = data?.summary || { totalSpent: 0, totalIncome: 0, savings: 0, savingsRate: 0 };
  const currency = summary.currency || 'INR';

  const totalBudgeted = data?.budgets?.reduce((acc, b) => acc + (b.budgetAmount || 0), 0) || 0;
  const totalBudgetSpent = data?.budgets?.reduce((acc, b) => acc + (b.spent || 0), 0) || 0;
  const budgetLeft = Math.max(0, totalBudgeted - totalBudgetSpent);

  return (
    <div>
      {/* Page Header */}
      <div className="d-flex flex-column flex-md-row justify-content-between align-items-md-center gap-3 mb-4">
        <div>
          <h2 className="page-title">Financial Overview</h2>
          <p className="page-subtitle">Monthly cashflow, category allocations, and recent activity</p>
        </div>

        <div className="d-flex align-items-center gap-2 flex-wrap">
          <input
            type="month"
            className="form-control fw-semibold mono-num"
            style={{ width: '165px' }}
            value={monthYear}
            onChange={(e) => setMonthYear(e.target.value)}
          />

          <Link
            to={`/reports?monthYear=${monthYear}`}
            className="btn btn-light fw-semibold d-flex align-items-center gap-2"
            title="Download Monthly Data"
          >
            <i className="bi bi-file-earmark-arrow-down"></i>
            <span className="d-none d-sm-inline">Export</span>
          </Link>

          <button
            type="button"
            className="btn btn-primary fw-semibold d-flex align-items-center gap-2"
            onClick={onOpenQuickAdd}
          >
            <i className="bi bi-plus-lg"></i>
            <span>Log Expense</span>
          </button>
        </div>
      </div>

      {/* 4-Column Hairline KPI Strip */}
      <div className="kpi-grid">
        <div className="kpi-cell">
          <div className="kpi-label-row">
            <span className="kpi-label">Monthly Income</span>
            <span className="kpi-dot" style={{ backgroundColor: '#10b981' }}></span>
          </div>
          <div className="kpi-value" style={{ color: '#34d399' }}>
            {formatCurrency(summary.totalIncome, currency)}
          </div>
          <div className="kpi-meta mono-num">
            {summary.incomeCount || 0} entries recorded
          </div>
        </div>

        <div className="kpi-cell">
          <div className="kpi-label-row">
            <span className="kpi-label">Total Spent</span>
            <span className="kpi-dot" style={{ backgroundColor: '#f43f5e' }}></span>
          </div>
          <div className="kpi-value" style={{ color: '#fb7185' }}>
            {formatCurrency(summary.totalSpent, currency)}
          </div>
          <div className="kpi-meta mono-num">
            {summary.expenseCount || 0} expenses logged
          </div>
        </div>

        <div className="kpi-cell">
          <div className="kpi-label-row">
            <span className="kpi-label">Net Savings</span>
            <span className="kpi-dot" style={{ backgroundColor: '#f4f4f5' }}></span>
          </div>
          <div className="kpi-value">
            {formatCurrency(summary.savings, currency)}
          </div>
          <div className="kpi-meta mono-num">
            {summary.savingsRate}% savings rate
          </div>
        </div>

        <div className="kpi-cell">
          <div className="kpi-label-row">
            <span className="kpi-label">Left to Spend</span>
            <span className="kpi-dot" style={{ backgroundColor: '#38bdf8' }}></span>
          </div>
          <div className="kpi-value">
            {totalBudgeted > 0 ? formatCurrency(budgetLeft, currency) : 'No Budget'}
          </div>
          <div className="kpi-meta mono-num">
            {totalBudgeted > 0 ? `${formatCurrency(totalBudgetSpent, currency)} used` : 'Configure a cap'}
          </div>
        </div>
      </div>

      {/* Charts Row (Asymmetric 5 / 7 Split) */}
      <div className="row g-4 mb-2">
        <div className="col-12 col-lg-5">
          <div className="fin-card h-100">
            <div className="fin-card-header">
              <h5 className="fw-bold mb-0 fs-6">Expense Breakdown</h5>
              <span className="ledger-pill mono-num">{getMonthName(monthYear)}</span>
            </div>
            <PieChart data={data?.categoryBreakdown || []} height={210} />
          </div>
        </div>

        <div className="col-12 col-lg-7">
          <div className="fin-card h-100">
            <div className="fin-card-header">
              <h5 className="fw-bold mb-0 fs-6">Income vs Expense Trend</h5>
              <span className="ledger-pill">Last 6 Months</span>
            </div>
            <TrendChart data={data?.monthlyTrends || []} height={240} />
          </div>
        </div>
      </div>

      {/* Budgets & Recent Transactions Row */}
      <div className="row g-4">
        <div className="col-12 col-lg-6">
          <div className="fin-card h-100">
            <div className="fin-card-header">
              <h5 className="fw-bold mb-0 fs-6">Category Budgets</h5>
              <Link to="/budgets" className="text-primary text-decoration-none small fw-semibold">
                Manage <i className="bi bi-chevron-right"></i>
              </Link>
            </div>

            {(!data?.budgets || data.budgets.length === 0) ? (
              <div className="text-center py-4 text-muted">
                <i className="bi bi-pie-chart fs-2 opacity-50 mb-2 d-block"></i>
                <p className="mb-3 small">No budgets set for {getMonthName(monthYear)}</p>
                <Link to="/budgets" className="btn btn-sm btn-light">
                  Set Monthly Budget
                </Link>
              </div>
            ) : (
              <div className="d-flex flex-column gap-3">
                {data.budgets.slice(0, 4).map((b) => (
                  <div key={b._id}>
                    <div className="d-flex justify-content-between align-items-center mb-1">
                      <div className="d-flex align-items-center gap-2">
                        <span>{b.category?.icon || '•'}</span>
                        <span className="fw-semibold small text-dark">{b.category?.name || 'Category'}</span>
                      </div>
                      <div className="small mono-num">
                        <strong className="text-dark">₹{b.spent.toLocaleString('en-IN')}</strong>
                        <span className="text-muted"> / ₹{b.budgetAmount.toLocaleString('en-IN')}</span>
                        <span
                          className={`badge ms-2 ${
                            b.status === 'exceeded'
                              ? 'bg-danger'
                              : b.status === 'warning'
                              ? 'bg-warning text-dark'
                              : 'bg-success'
                          }`}
                        >
                          {b.percentage}%
                        </span>
                      </div>
                    </div>
                    <div className="progress">
                      <div
                        className={`progress-bar ${
                          b.status === 'exceeded' ? 'bg-danger' : b.status === 'warning' ? 'bg-warning' : 'bg-success'
                        }`}
                        style={{ width: `${Math.min(b.percentage, 100)}%` }}
                      ></div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        <div className="col-12 col-lg-6">
          <div className="fin-card h-100">
            <div className="fin-card-header">
              <h5 className="fw-bold mb-0 fs-6">Recent Activity</h5>
              <Link to="/expenses" className="text-primary text-decoration-none small fw-semibold">
                View All <i className="bi bi-chevron-right"></i>
              </Link>
            </div>

            {(!data?.recentTransactions || data.recentTransactions.length === 0) ? (
              <div className="text-center py-4 text-muted">
                <i className="bi bi-receipt fs-2 opacity-50 mb-2 d-block"></i>
                <p className="mb-0 small">No recent transactions yet.</p>
              </div>
            ) : (
              <div className="d-flex flex-column">
                {data.recentTransactions.map((tx) => (
                  <div
                    key={tx._id}
                    className="py-2 d-flex justify-content-between align-items-center"
                    style={{ borderBottom: '1px solid rgba(255, 255, 255, 0.06)' }}
                  >
                    <div className="d-flex align-items-center gap-3 min-w-0">
                      <div
                        className="rounded-2 d-flex align-items-center justify-content-center flex-shrink-0"
                        style={{
                          width: '36px',
                          height: '36px',
                          backgroundColor: '#171a23',
                          fontSize: '1rem',
                          border: '1px solid rgba(255, 255, 255, 0.08)',
                        }}
                      >
                        {tx.icon}
                      </div>
                      <div className="min-w-0">
                        <div className="fw-semibold text-dark small text-truncate">{tx.title}</div>
                        <div className="text-muted text-truncate" style={{ fontSize: '0.74rem' }}>
                          {new Date(tx.date).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })} · {tx.subtitle}
                        </div>
                      </div>
                    </div>
                    <div
                      className={`fw-bold mono-num small ms-2 flex-shrink-0 ${
                        tx.type === 'income' ? 'text-success' : 'text-danger'
                      }`}
                    >
                      {tx.type === 'income' ? '+' : '-'}₹{tx.amount.toLocaleString('en-IN')}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
