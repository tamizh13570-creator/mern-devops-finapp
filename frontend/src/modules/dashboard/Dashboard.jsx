import React, { useState, useEffect, useCallback } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import api from '../../utils/api';
import { formatCurrency, getCurrentMonthYear, getMonthName } from '../../utils/helpers';
import TrendChart from '../../components/charts/TrendChart';

const Dashboard = ({ onOpenQuickAdd }) => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [data, setData] = useState(null);
  const [recurringBills, setRecurringBills] = useState([]);
  const [loading, setLoading] = useState(true);
  const [monthYear, setMonthYear] = useState(getCurrentMonthYear());
  const [statTab, setStatTab] = useState('spending');
  const [rightTab, setRightTab] = useState('categories');
  const [cardSlide, setCardSlide] = useState(0);
  const [hideDetails, setHideDetails] = useState(false);
  const [payingId, setPayingId] = useState(null);
  const [paidIds, setPaidIds] = useState({});

  const fetchDashboardData = useCallback(async (mYear) => {
    setLoading(true);
    try {
      const [dashRes, recRes] = await Promise.all([
        api.get(`/dashboard?monthYear=${mYear}`),
        api.get('/recurring').catch(() => ({ data: { data: [] } })),
      ]);
      setData(dashRes.data.data);
      const activeExpenses = (recRes.data?.data || []).filter(
        (item) => item.isActive !== false && item.type === 'expense'
      );
      setRecurringBills(activeExpenses);
    } catch (err) {
      console.error('Failed to load dashboard:', err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchDashboardData(monthYear);
  }, [monthYear, fetchDashboardData]);

  const handlePayRecurring = async (bill) => {
    const categoryId = bill.category?._id || bill.category;
    if (!categoryId) {
      navigate('/recurring');
      return;
    }

    setPayingId(bill._id);
    try {
      await api.post('/expenses', {
        amount: bill.amountInRupees || bill.amount,
        category: categoryId,
        date: new Date().toISOString().split('T')[0],
        paymentMethod: bill.paymentMethod || 'upi',
        note: bill.note || bill.category?.name || 'Monthly Payment',
      });
      setPaidIds((prev) => ({ ...prev, [bill._id]: true }));
      fetchDashboardData(monthYear);
    } catch (err) {
      console.error('Failed to record payment:', err);
    } finally {
      setPayingId(null);
    }
  };

  if (loading && !data) {
    return (
      <div className="d-flex justify-content-center align-items-center" style={{ minHeight: '60vh' }}>
        <div className="spinner-border text-light" role="status"></div>
      </div>
    );
  }

  const summary = data?.summary || {
    totalSpent: 0,
    totalIncome: 0,
    savings: 0,
    savingsRate: 0,
    expenseCount: 0,
    incomeCount: 0,
  };
  const currency = summary.currency || user?.currency || 'INR';

  const totalBudgeted = data?.budgets?.reduce((acc, b) => acc + (b.budgetAmount || 0), 0) || 0;
  const totalBudgetSpent = data?.budgets?.reduce((acc, b) => acc + (b.spent || 0), 0) || 0;
  const budgetLeft = Math.max(0, totalBudgeted - totalBudgetSpent);
  const budgetPct = totalBudgeted > 0 ? Math.round((totalBudgetSpent / totalBudgeted) * 100) : 0;

  const maskValue = (val) => (hideDetails ? '••••••' : val);

  const cardSlides = [
    {
      label: 'Net balance',
      amount: formatCurrency(summary.savings, currency),
      brand: 'FinApp Ledger',
      tag: getMonthName(monthYear),
    },
    {
      label: totalBudgeted > 0 ? 'Budget remaining' : 'Total spending',
      amount: formatCurrency(totalBudgeted > 0 ? budgetLeft : summary.totalSpent, currency),
      brand: totalBudgeted > 0 ? `${budgetPct}% used` : `${summary.expenseCount || 0} txns`,
      tag: currency,
    },
  ];
  const activeCard = cardSlides[cardSlide] || cardSlides[0];

  const categoryTotal = (data?.categoryBreakdown || []).reduce((acc, c) => acc + (c.amount || 0), 0);

  return (
    <div>
      {/* Compact Top Control Strip */}
      <div className="d-flex flex-column flex-md-row justify-content-between align-items-md-center gap-3 mb-4">
        <div>
          <h2 className="page-title mb-0">Overview</h2>
          <p className="page-subtitle">Smart cashflow analytics, budgets, and monthly payments</p>
        </div>

        <div className="d-flex align-items-center gap-2 flex-wrap">
          <input
            type="month"
            className="form-control fw-semibold mono-num"
            style={{ width: '165px' }}
            value={monthYear}
            onChange={(e) => setMonthYear(e.target.value)}
            aria-label="Select month"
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

      {/* Main Smart Banking 2-Column Layout */}
      <div className="row g-4 align-items-start">
        {/* Center Main Column */}
        <div className="col-12 col-xl-8 d-flex flex-column gap-4">
          {/* Statistic Curve Panel */}
          <div className="banking-glass-panel">
            <div className="d-flex flex-wrap justify-content-between align-items-center gap-3 mb-3">
              <h5 className="fw-bold mb-0 text-white" style={{ fontSize: '1.25rem', letterSpacing: '-0.02em' }}>
                Statistic
              </h5>

              <div className="d-flex align-items-center gap-3 gap-sm-4 flex-wrap">
                {[
                  { key: 'spending', label: 'Spending' },
                  { key: 'earning', label: 'Earning' },
                  { key: 'net', label: 'Net Flow' },
                ].map((tab) => (
                  <button
                    key={tab.key}
                    type="button"
                    className={`stat-tab-btn${statTab === tab.key ? ' active' : ''}`}
                    onClick={() => setStatTab(tab.key)}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>
            </div>

            <TrendChart
              data={data?.monthlyTrends || []}
              height={225}
              metric={statTab}
              currency={currency}
            />
          </div>

          {/* Dual Earning & Spending Cards */}
          <div className="row g-3">
            <div className="col-12 col-sm-6">
              <div className="dual-stat-card earning h-100">
                <div className="d-flex justify-content-between align-items-center mb-2">
                  <span className="small fw-semibold" style={{ color: 'var(--text-secondary)' }}>
                    Earning
                  </span>
                  <Link
                    to="/income"
                    className="text-muted text-decoration-none"
                    title="View Income"
                    aria-label="View Income"
                  >
                    <i className="bi bi-three-dots"></i>
                  </Link>
                </div>

                <div className="fs-3 fw-bold text-white mono-num mb-3">
                  {maskValue(formatCurrency(summary.totalIncome, currency))}
                </div>

                <div className="dual-stat-trend" style={{ color: '#34d399' }}>
                  <span
                    className="dual-stat-trend-dot"
                    style={{ background: 'rgba(16, 185, 129, 0.2)', color: '#34d399' }}
                  >
                    <i className="bi bi-arrow-up-right"></i>
                  </span>
                  <span className="mono-num">{summary.savingsRate}% saved</span>
                  <span className="text-muted fw-normal small ms-1">
                    · {summary.incomeCount || 0} entries
                  </span>
                </div>
              </div>
            </div>

            <div className="col-12 col-sm-6">
              <div className="dual-stat-card spending h-100">
                <div className="d-flex justify-content-between align-items-center mb-2">
                  <span className="small fw-semibold" style={{ color: 'var(--text-secondary)' }}>
                    Spending
                  </span>
                  <Link
                    to="/expenses"
                    className="text-muted text-decoration-none"
                    title="View Expenses"
                    aria-label="View Expenses"
                  >
                    <i className="bi bi-three-dots"></i>
                  </Link>
                </div>

                <div className="fs-3 fw-bold text-white mono-num mb-3">
                  {maskValue(formatCurrency(summary.totalSpent, currency))}
                </div>

                <div className="dual-stat-trend" style={{ color: '#fb7185' }}>
                  <span
                    className="dual-stat-trend-dot"
                    style={{ background: 'rgba(244, 63, 94, 0.2)', color: '#fb7185' }}
                  >
                    <i className="bi bi-arrow-down-right"></i>
                  </span>
                  <span className="mono-num">
                    {totalBudgeted > 0 ? `${budgetPct}% of cap` : `${summary.expenseCount || 0} logged`}
                  </span>
                  <span className="text-muted fw-normal small ms-1">
                    · {getMonthName(monthYear)}
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Monthly Payment / Bills Section */}
          <div className="banking-glass-panel">
            <div className="d-flex justify-content-between align-items-center mb-3">
              <h6 className="fw-bold mb-0 text-white" style={{ fontSize: '1.05rem' }}>
                Monthly payment
              </h6>
              <Link
                to="/recurring"
                className="payment-row-btn text-decoration-none d-inline-flex align-items-center gap-1"
              >
                <span>Add</span>
                <i className="bi bi-plus"></i>
              </Link>
            </div>

            {recurringBills.length > 0 ? (
              <div className="d-flex flex-column gap-2">
                {recurringBills.slice(0, 4).map((bill) => {
                  const isPaid = paidIds[bill._id];
                  const isPaying = payingId === bill._id;
                  const catColor = bill.category?.color || '#6366f1';
                  return (
                    <div
                      key={bill._id}
                      className="d-flex align-items-center justify-content-between gap-2 gap-sm-3 py-2 px-1 px-sm-2 rounded-3"
                      style={{ borderBottom: '1px solid rgba(255, 255, 255, 0.05)' }}
                    >
                      <div className="d-flex align-items-center gap-3 min-w-0">
                        <div
                          className="rounded-3 d-flex align-items-center justify-content-center flex-shrink-0"
                          style={{
                            width: '40px',
                            height: '40px',
                            background: `${catColor}24`,
                            border: `1px solid ${catColor}45`,
                            fontSize: '1.1rem',
                          }}
                        >
                          {bill.category?.icon || '🔄'}
                        </div>
                        <div className="min-w-0">
                          <div className="fw-semibold text-white small text-truncate">
                            {bill.note || bill.category?.name || 'Scheduled Bill'}
                          </div>
                          <div className="text-muted" style={{ fontSize: '0.74rem' }}>
                            Due{' '}
                            {bill.nextDueDate
                              ? new Date(bill.nextDueDate).toLocaleDateString('en-IN', {
                                  day: 'numeric',
                                  month: 'short',
                                })
                              : bill.frequency}
                          </div>
                        </div>
                      </div>

                      <div className="d-flex align-items-center gap-3 flex-shrink-0">
                        <span className="fw-bold text-white mono-num small">
                          {maskValue(formatCurrency(bill.amountInRupees || bill.amount, currency))}
                        </span>
                        <button
                          type="button"
                          className="payment-row-btn"
                          disabled={isPaying || isPaid}
                          onClick={() => handlePayRecurring(bill)}
                        >
                          {isPaid ? 'Paid ✓' : isPaying ? '...' : 'Pay now'}
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            ) : (data?.recentTransactions || []).filter((t) => t.type === 'expense').length > 0 ? (
              <div className="d-flex flex-column gap-2">
                {data.recentTransactions
                  .filter((t) => t.type === 'expense')
                  .slice(0, 4)
                  .map((tx) => {
                    const accent = tx.color || '#6366f1';
                    return (
                      <div
                        key={tx._id}
                        className="d-flex align-items-center justify-content-between gap-2 gap-sm-3 py-2 px-1 px-sm-2 rounded-3"
                        style={{ borderBottom: '1px solid rgba(255, 255, 255, 0.05)' }}
                      >
                        <div className="d-flex align-items-center gap-3 min-w-0">
                          <div
                            className="rounded-3 d-flex align-items-center justify-content-center flex-shrink-0"
                            style={{
                              width: '40px',
                              height: '40px',
                              background: `${accent}24`,
                              border: `1px solid ${accent}45`,
                              fontSize: '1.1rem',
                            }}
                          >
                            {tx.icon || '💳'}
                          </div>
                          <div className="min-w-0">
                            <div className="fw-semibold text-white small text-truncate">{tx.title}</div>
                            <div className="text-muted text-truncate" style={{ fontSize: '0.74rem' }}>
                              {new Date(tx.date).toLocaleDateString('en-IN', {
                                day: 'numeric',
                                month: 'short',
                              })}{' '}
                              · {tx.subtitle}
                            </div>
                          </div>
                        </div>

                        <div className="d-flex align-items-center gap-3 flex-shrink-0">
                          <span className="fw-bold text-white mono-num small">
                            {maskValue(formatCurrency(tx.amount, currency))}
                          </span>
                          <Link to="/expenses" className="payment-row-btn text-decoration-none">
                            View
                          </Link>
                        </div>
                      </div>
                    );
                  })}
              </div>
            ) : (
              <div className="text-center py-4 text-muted small">
                No scheduled payments yet.{' '}
                <Link to="/recurring" className="text-primary text-decoration-none fw-semibold">
                  Schedule a monthly bill
                </Link>
              </div>
            )}
          </div>
        </div>

        {/* Right Rail Column — Card Stack, Account Info & Tabbed Breakdown */}
        <div className="col-12 col-xl-4">
          <div className="banking-glass-panel">
            {/* Stacked Frosted Emerald Card */}
            <div className="virtual-card-stack">
              <div className="virtual-card-back" aria-hidden="true"></div>
              <div className="virtual-card-front">
                <div className="d-flex justify-content-between align-items-start mb-3">
                  <div>
                    <div className="small opacity-75 mb-1">{activeCard.label}</div>
                    <div className="fs-3 fw-bold mono-num">{maskValue(activeCard.amount)}</div>
                  </div>
                  <div className="d-flex flex-column align-items-end gap-2">
                    <div className="virtual-card-chip" aria-hidden="true"></div>
                    <button
                      type="button"
                      className="virtual-card-next-btn"
                      onClick={() => setCardSlide((prev) => (prev + 1) % cardSlides.length)}
                      aria-label="Switch card balance view"
                    >
                      <i className="bi bi-chevron-right"></i>
                    </button>
                  </div>
                </div>

                <div className="d-flex justify-content-between align-items-end mt-4 pt-2">
                  <div>
                    <div className="small opacity-75" style={{ fontSize: '0.72rem' }}>
                      {activeCard.brand}
                    </div>
                    <div className="mono-num small fw-semibold" style={{ letterSpacing: '0.08em' }}>
                      {hideDetails ? '•••• •••• •••• ••••' : '•••• •••• •••• 2026'}
                    </div>
                  </div>
                  <div className="mono-num small opacity-90">{activeCard.tag}</div>
                </div>
              </div>
            </div>

            {/* Slide Indicator Dots */}
            <div className="d-flex justify-content-center gap-1 mb-4">
              {cardSlides.map((_, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => setCardSlide(idx)}
                  aria-label={`Card view ${idx + 1}`}
                  style={{
                    width: cardSlide === idx ? '16px' : '6px',
                    height: '4px',
                    borderRadius: '999px',
                    border: 'none',
                    padding: 0,
                    background: cardSlide === idx ? '#ffffff' : 'rgba(255, 255, 255, 0.25)',
                    transition: 'all 0.2s ease',
                    cursor: 'pointer',
                  }}
                />
              ))}
            </div>

            {/* Account Information */}
            <div className="d-flex justify-content-between align-items-center mb-2">
              <h6 className="fw-bold mb-0 text-white" style={{ fontSize: '0.96rem' }}>
                Account information
              </h6>
              <button
                type="button"
                className="btn btn-link btn-sm p-0 text-muted"
                onClick={() => setHideDetails((prev) => !prev)}
                aria-label={hideDetails ? 'Show account details' : 'Hide account details'}
                title={hideDetails ? 'Show values' : 'Hide values'}
              >
                <i className={`bi ${hideDetails ? 'bi-eye' : 'bi-eye-slash'}`}></i>
              </button>
            </div>

            <div className="card-info-grid mb-4">
              <div className="row g-3">
                <div className="col-6">
                  <div className="text-muted" style={{ fontSize: '0.7rem' }}>
                    Account holder
                  </div>
                  <div className="fw-semibold text-white small text-truncate">
                    {user?.name || 'FinApp User'}
                  </div>
                </div>
                <div className="col-6">
                  <div className="text-muted" style={{ fontSize: '0.7rem' }}>
                    Primary currency
                  </div>
                  <div className="fw-semibold text-white small mono-num">{currency}</div>
                </div>
                <div className="col-6">
                  <div className="text-muted" style={{ fontSize: '0.7rem' }}>
                    Monthly cap
                  </div>
                  <div className="fw-semibold text-white small mono-num">
                    {totalBudgeted > 0 ? maskValue(formatCurrency(totalBudgeted, currency)) : 'Not set'}
                  </div>
                </div>
                <div className="col-6">
                  <div className="text-muted" style={{ fontSize: '0.7rem' }}>
                    Savings rate
                  </div>
                  <div className="fw-semibold small mono-num" style={{ color: '#34d399' }}>
                    {hideDetails ? '••%' : `${summary.savingsRate}%`}
                  </div>
                </div>
              </div>
            </div>

            {/* Bottom Tabbed Feed (Categories | History | Budgets) */}
            <div
              className="d-flex align-items-center gap-3 gap-sm-4 mb-3 flex-wrap"
              style={{ borderBottom: '1px solid rgba(255, 255, 255, 0.08)' }}
            >
              {[
                { key: 'categories', label: 'Categories' },
                { key: 'history', label: 'History' },
                { key: 'budgets', label: 'Budgets' },
              ].map((tab) => (
                <button
                  key={tab.key}
                  type="button"
                  className={`bank-tab-btn${rightTab === tab.key ? ' active' : ''}`}
                  onClick={() => setRightTab(tab.key)}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            {rightTab === 'categories' && (
              <div className="d-flex flex-column gap-2">
                {(!data?.categoryBreakdown || data.categoryBreakdown.length === 0) ? (
                  <div className="text-center py-3 text-muted small">
                    No category spending for {getMonthName(monthYear)}.
                  </div>
                ) : (
                  data.categoryBreakdown.slice(0, 4).map((cat, idx) => {
                    const pct =
                      categoryTotal > 0 ? Math.round(((cat.amount || 0) / categoryTotal) * 100) : 0;
                    const catColor = cat.color || '#10b981';
                    return (
                      <div
                        key={cat.categoryId || idx}
                        className="d-flex align-items-center justify-content-between py-2"
                      >
                        <div className="d-flex align-items-center gap-3 min-w-0">
                          <div
                            className="rounded-3 d-flex align-items-center justify-content-center flex-shrink-0"
                            style={{
                              width: '36px',
                              height: '36px',
                              background: `${catColor}22`,
                              border: `1px solid ${catColor}55`,
                              fontSize: '1rem',
                            }}
                          >
                            {cat.icon || '🏷️'}
                          </div>
                          <div className="min-w-0">
                            <div className="fw-semibold text-white small text-truncate">{cat.name}</div>
                            <div className="text-muted mono-num" style={{ fontSize: '0.72rem' }}>
                              {maskValue(formatCurrency(cat.amount, currency))}
                            </div>
                          </div>
                        </div>

                        <span className="payment-row-btn mono-num" style={{ pointerEvents: 'none' }}>
                          {pct}%
                        </span>
                      </div>
                    );
                  })
                )}
              </div>
            )}

            {rightTab === 'history' && (
              <div className="d-flex flex-column gap-2">
                {(!data?.recentTransactions || data.recentTransactions.length === 0) ? (
                  <div className="text-center py-3 text-muted small">No recent transactions yet.</div>
                ) : (
                  data.recentTransactions.slice(0, 4).map((tx) => (
                    <div
                      key={tx._id}
                      className="d-flex align-items-center justify-content-between py-2"
                    >
                      <div className="d-flex align-items-center gap-3 min-w-0">
                        <div
                          className="rounded-3 d-flex align-items-center justify-content-center flex-shrink-0"
                          style={{
                            width: '36px',
                            height: '36px',
                            background: 'rgba(255, 255, 255, 0.05)',
                            border: '1px solid rgba(255, 255, 255, 0.08)',
                          }}
                        >
                          {tx.icon}
                        </div>
                        <div className="min-w-0">
                          <div className="fw-semibold text-white small text-truncate">{tx.title}</div>
                          <div className="text-muted" style={{ fontSize: '0.72rem' }}>
                            {new Date(tx.date).toLocaleDateString('en-IN', {
                              day: 'numeric',
                              month: 'short',
                            })}
                          </div>
                        </div>
                      </div>
                      <span
                        className={`mono-num small fw-semibold ${
                          tx.type === 'income' ? 'text-success' : 'text-danger'
                        }`}
                      >
                        {tx.type === 'income' ? '+' : '-'}
                        {maskValue(formatCurrency(tx.amount, currency))}
                      </span>
                    </div>
                  ))
                )}
              </div>
            )}

            {rightTab === 'budgets' && (
              <div className="d-flex flex-column gap-2">
                {(!data?.budgets || data.budgets.length === 0) ? (
                  <div className="text-center py-3 text-muted small">
                    No budgets configured.{' '}
                    <Link to="/budgets" className="text-primary text-decoration-none fw-semibold">
                      Set budget
                    </Link>
                  </div>
                ) : (
                  data.budgets.slice(0, 4).map((b) => (
                    <div
                      key={b._id}
                      className="d-flex align-items-center justify-content-between py-2"
                    >
                      <div className="d-flex align-items-center gap-3 min-w-0">
                        <div
                          className="rounded-3 d-flex align-items-center justify-content-center flex-shrink-0"
                          style={{
                            width: '36px',
                            height: '36px',
                            background: `${b.category?.color || '#10b981'}22`,
                            border: `1px solid ${b.category?.color || '#10b981'}45`,
                          }}
                        >
                          {b.category?.icon || '🎯'}
                        </div>
                        <div className="min-w-0">
                          <div className="fw-semibold text-white small text-truncate">
                            {b.category?.name || 'Budget'}
                          </div>
                          <div className="text-muted mono-num" style={{ fontSize: '0.72rem' }}>
                            {maskValue(formatCurrency(b.spent, currency))} /{' '}
                            {maskValue(formatCurrency(b.budgetAmount, currency))}
                          </div>
                        </div>
                      </div>
                      <span
                        className={`badge mono-num ${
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
                  ))
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
