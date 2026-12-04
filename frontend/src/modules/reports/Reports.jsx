import React, { useState, useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import api from '../../utils/api';
import { getCurrentMonthYear, getMonthName } from '../../utils/helpers';

const Reports = () => {
  const location = useLocation();
  const queryParams = new URLSearchParams(location.search);
  const initialMonth = queryParams.get('monthYear') || getCurrentMonthYear();

  const [monthYear, setMonthYear] = useState(initialMonth);
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [downloading, setDownloading] = useState({ csv: false, pdf: false, json: false });

  useEffect(() => {
    fetchMonthData(monthYear);
  }, [monthYear]);

  const fetchMonthData = async (mYear) => {
    setLoading(true);
    try {
      const res = await api.get(`/reports/summary/${mYear}`);
      setData(res.data.data);
    } catch (err) {
      console.error('Failed to load report data:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleDownloadCSV = async () => {
    setDownloading((prev) => ({ ...prev, csv: true }));
    try {
      const res = await api.get(`/reports/download/csv/${monthYear}`, {
        responseType: 'blob',
      });
      const blob = new Blob([res.data], { type: 'text/csv' });
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', `finapp-report-${monthYear}.csv`);
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(url);
    } catch (err) {
      alert('Failed to download CSV: ' + (err.message || 'Error'));
    } finally {
      setDownloading((prev) => ({ ...prev, csv: false }));
    }
  };

  const handleDownloadPDF = async () => {
    setDownloading((prev) => ({ ...prev, pdf: true }));
    try {
      const res = await api.get(`/reports/download/pdf/${monthYear}`, {
        responseType: 'blob',
      });
      const blob = new Blob([res.data], { type: 'application/pdf' });
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', `finapp-statement-${monthYear}.pdf`);
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(url);
    } catch (err) {
      alert('Failed to download PDF: ' + (err.message || 'Error'));
    } finally {
      setDownloading((prev) => ({ ...prev, pdf: false }));
    }
  };

  const handleDownloadJSON = async () => {
    setDownloading((prev) => ({ ...prev, json: true }));
    try {
      const res = await api.get(`/reports/download/json/${monthYear}`, {
        responseType: 'blob',
      });
      const blob = new Blob([res.data], { type: 'application/json' });
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', `finapp-backup-${monthYear}.json`);
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(url);
    } catch (err) {
      alert('Failed to download JSON: ' + (err.message || 'Error'));
    } finally {
      setDownloading((prev) => ({ ...prev, json: false }));
    }
  };

  return (
    <div>
      <div className="d-flex flex-column flex-md-row justify-content-between align-items-md-center gap-3 mb-4">
        <div>
          <h2 className="page-title">Exports &amp; Reports</h2>
          <p className="page-subtitle">Download monthly financial statements in CSV, PDF, or JSON</p>
        </div>

        <div className="d-flex align-items-center gap-2 flex-wrap">
          <label className="fw-semibold small text-muted text-nowrap">Period:</label>
          <input
            type="month"
            className="form-control fw-semibold mono-num"
            style={{ width: '165px' }}
            value={monthYear}
            onChange={(e) => setMonthYear(e.target.value)}
          />
        </div>
      </div>

      {/* Period Summary Strip */}
      <div className="download-hero-card">
        <div className="row align-items-center g-3">
          <div className="col-lg-6">
            <span className="ledger-pill mb-2 mono-num">{getMonthName(monthYear)}</span>
            <h4 className="fw-bold text-dark mb-1">Statement Summary</h4>
            <p className="text-muted mb-0 small">
              Select a format below to save {getMonthName(monthYear)} transactions and summaries to your disk.
            </p>
          </div>
          <div className="col-lg-6">
            <div className="row g-2">
              <div className="col-12 col-sm-4">
                <div className="p-3 rounded-3" style={{ background: '#171a23', border: '1px solid rgba(255,255,255,0.07)' }}>
                  <div className="kpi-label mb-1">Income</div>
                  <div className="fw-bold text-success fs-6 mono-num">₹{data?.totalIncome?.toLocaleString('en-IN') || 0}</div>
                </div>
              </div>
              <div className="col-12 col-sm-4">
                <div className="p-3 rounded-3" style={{ background: '#171a23', border: '1px solid rgba(255,255,255,0.07)' }}>
                  <div className="kpi-label mb-1">Expenses</div>
                  <div className="fw-bold text-danger fs-6 mono-num">₹{data?.totalExpense?.toLocaleString('en-IN') || 0}</div>
                </div>
              </div>
              <div className="col-12 col-sm-4">
                <div className="p-3 rounded-3" style={{ background: '#171a23', border: '1px solid rgba(255,255,255,0.07)' }}>
                  <div className="kpi-label mb-1">Savings</div>
                  <div className="fw-bold text-dark fs-6 mono-num">₹{data?.netSavings?.toLocaleString('en-IN') || 0}</div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Download Format Cards */}
      <div className="row g-3 mb-4">
        <div className="col-12 col-md-4">
          <div className="download-btn-card" onClick={handleDownloadCSV}>
            <div>
              <div className="download-icon-box text-success" style={{ background: 'rgba(16,185,129,0.1)' }}>
                <i className="bi bi-file-earmark-spreadsheet"></i>
              </div>
              <h6 className="fw-bold text-dark mb-1">CSV Spreadsheet</h6>
              <p className="text-muted small mb-4">
                Raw spreadsheet export with transaction breakdown, tags, and notes.
              </p>
            </div>
            <button type="button" className="btn btn-light w-100 fw-semibold" disabled={downloading.csv}>
              {downloading.csv ? 'Exporting...' : 'Save CSV'}
            </button>
          </div>
        </div>

        <div className="col-12 col-md-4">
          <div className="download-btn-card" onClick={handleDownloadPDF}>
            <div>
              <div className="download-icon-box text-danger" style={{ background: 'rgba(244,63,94,0.1)' }}>
                <i className="bi bi-file-earmark-pdf"></i>
              </div>
              <h6 className="fw-bold text-dark mb-1">PDF Statement</h6>
              <p className="text-muted small mb-4">
                Formatted monthly statement with executive summary and category tables.
              </p>
            </div>
            <button type="button" className="btn btn-primary w-100 fw-semibold" disabled={downloading.pdf}>
              {downloading.pdf ? 'Generating PDF...' : 'Save PDF'}
            </button>
          </div>
        </div>

        <div className="col-12 col-md-4">
          <div className="download-btn-card" onClick={handleDownloadJSON}>
            <div>
              <div className="download-icon-box text-info" style={{ background: 'rgba(56,189,248,0.1)' }}>
                <i className="bi bi-filetype-json"></i>
              </div>
              <h6 className="fw-bold text-dark mb-1">JSON Backup</h6>
              <p className="text-muted small mb-4">
                Structured raw JSON archive for portable backups and developer tooling.
              </p>
            </div>
            <button type="button" className="btn btn-light w-100 fw-semibold" disabled={downloading.json}>
              {downloading.json ? 'Saving JSON...' : 'Save JSON'}
            </button>
          </div>
        </div>
      </div>

      {/* Preview Table */}
      <div className="fin-card">
        <div className="fin-card-header">
          <div>
            <h5 className="fw-bold mb-1 fs-6">Statement Preview ({getMonthName(monthYear)})</h5>
            <p className="text-muted small mb-0 mono-num">
              {data?.expenseCount || 0} expenses · {data?.incomeCount || 0} incomes
            </p>
          </div>
        </div>

        {loading ? (
          <div className="text-center py-5">
            <div className="spinner-border text-light" role="status"></div>
          </div>
        ) : (
          <div className="table-responsive">
            <table className="ledger-table">
              <thead>
                <tr>
                  <th>Type</th>
                  <th>Date</th>
                  <th>Category / Source</th>
                  <th>Method</th>
                  <th>Note</th>
                  <th className="text-end">Amount</th>
                </tr>
              </thead>
              <tbody>
                {(!data?.expenses?.length && !data?.incomes?.length) ? (
                  <tr>
                    <td colSpan="6" className="text-center py-4 text-muted">
                      No records found for {getMonthName(monthYear)}.
                    </td>
                  </tr>
                ) : (
                  <>
                    {data?.incomes?.map((inc) => (
                      <tr key={`inc-${inc.id}`}>
                        <td>
                          <span className="ledger-pill text-success">Income</span>
                        </td>
                        <td className="mono-num small text-muted">{inc.date}</td>
                        <td className="fw-semibold">{inc.source}</td>
                        <td className="text-muted small text-capitalize">{inc.paymentMethod}</td>
                        <td className="text-muted small">{inc.note || '-'}</td>
                        <td className="text-end fw-bold text-success mono-num">+₹{inc.amount.toFixed(2)}</td>
                      </tr>
                    ))}
                    {data?.expenses?.map((exp) => (
                      <tr key={`exp-${exp.id}`}>
                        <td>
                          <span className="ledger-pill text-danger">Expense</span>
                        </td>
                        <td className="mono-num small text-muted">{exp.date}</td>
                        <td className="fw-semibold">{exp.category}</td>
                        <td className="text-muted small text-capitalize">{exp.paymentMethod}</td>
                        <td className="text-muted small">{exp.note || '-'}</td>
                        <td className="text-end fw-bold text-danger mono-num">-₹{exp.amount.toFixed(2)}</td>
                      </tr>
                    ))}
                  </>
                )}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};

export default Reports;
