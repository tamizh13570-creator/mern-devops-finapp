import React, { useState, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate, NavLink } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import './App.css';

// Components
import Sidebar from './components/Sidebar';
import Navbar from './components/Navbar';
import LockScreen from './components/LockScreen';
import DemoBanner from './components/DemoBanner';
import ExpenseModal from './modules/expenses/ExpenseModal';

// Auth Pages
import Welcome from './modules/auth/Welcome';
import Login from './modules/auth/Login';
import Register from './modules/auth/Register';
import VerifyOTP from './modules/auth/VerifyOTP';

// App Modules
import Dashboard from './modules/dashboard/Dashboard';
import ExpenseList from './modules/expenses/ExpenseList';
import IncomeList from './modules/income/IncomeList';
import BudgetList from './modules/budgets/BudgetList';
import CategoryList from './modules/categories/CategoryList';
import RecurringList from './modules/recurring/RecurringList';
import Reports from './modules/reports/Reports';
import Settings from './modules/settings/Settings';

const MobileBottomNav = ({ onOpenSidebar }) => (
  <nav className="mobile-bottom-nav">
    <NavLink to="/" end className={({ isActive }) => `mobile-nav-item${isActive ? ' active' : ''}`}>
      <i className="bi bi-grid-1x2"></i>
      <span>Overview</span>
    </NavLink>
    <NavLink to="/expenses" className={({ isActive }) => `mobile-nav-item${isActive ? ' active' : ''}`}>
      <i className="bi bi-wallet2"></i>
      <span>Expenses</span>
    </NavLink>
    <NavLink to="/income" className={({ isActive }) => `mobile-nav-item${isActive ? ' active' : ''}`}>
      <i className="bi bi-cash-coin"></i>
      <span>Income</span>
    </NavLink>
    <NavLink to="/budgets" className={({ isActive }) => `mobile-nav-item${isActive ? ' active' : ''}`}>
      <i className="bi bi-pie-chart"></i>
      <span>Budgets</span>
    </NavLink>
    <button type="button" className="mobile-nav-item" onClick={onOpenSidebar}>
      <i className="bi bi-list"></i>
      <span>Menu</span>
    </button>
  </nav>
);

const ProtectedLayout = ({ children }) => {
  const { isAuthenticated, loading, isLocked } = useAuth();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [quickAddOpen, setQuickAddOpen] = useState(false);
  const [refreshKey, setRefreshKey] = useState(0);

  useEffect(() => {
    if (!sidebarOpen) return;
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') {
        setSidebarOpen(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [sidebarOpen]);

  if (loading) {
    return (
      <div className="d-flex flex-column justify-content-center align-items-center vh-100">
        <div className="spinner-border text-light mb-3" style={{ width: '2.25rem', height: '2.25rem', borderWidth: '2px' }} role="status"></div>
        <div className="text-muted small">Loading workspace...</div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return <Navigate to="/welcome" replace />;
  }

  if (isLocked) {
    return <LockScreen />;
  }

  const handleQuickAddSuccess = () => {
    setRefreshKey((prev) => prev + 1);
  };

  return (
    <div className="app-container">
      {sidebarOpen && (
        <div className="sidebar-overlay" onClick={() => setSidebarOpen(false)} />
      )}

      <Sidebar isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} />

      <div className="main-wrapper">
        <DemoBanner />
        <Navbar
          isSidebarOpen={sidebarOpen}
          onToggleSidebar={() => setSidebarOpen((prev) => !prev)}
          onOpenQuickAdd={() => setQuickAddOpen(true)}
        />

        <main className="page-content" key={refreshKey}>
          {React.cloneElement(children, { onOpenQuickAdd: () => setQuickAddOpen(true) })}
        </main>
      </div>

      <button
        type="button"
        className="fab-quick-add"
        title="Quick Add Expense"
        onClick={() => setQuickAddOpen(true)}
      >
        <i className="bi bi-plus-lg"></i>
      </button>

      <ExpenseModal
        isOpen={quickAddOpen}
        onClose={() => setQuickAddOpen(false)}
        onSuccess={handleQuickAddSuccess}
      />

      <MobileBottomNav onOpenSidebar={() => setSidebarOpen(true)} />
    </div>
  );
};

function AppRoutes() {
  const { isAuthenticated, loading } = useAuth();

  if (loading) {
    return (
      <div className="d-flex flex-column justify-content-center align-items-center vh-100">
        <div className="spinner-border text-light mb-3" style={{ width: '2.25rem', height: '2.25rem', borderWidth: '2px' }} role="status"></div>
        <div className="text-muted small">Loading workspace...</div>
      </div>
    );
  }

  return (
    <Routes>
      <Route
        path="/welcome"
        element={isAuthenticated ? <Navigate to="/" replace /> : <Welcome />}
      />
      <Route
        path="/login"
        element={isAuthenticated ? <Navigate to="/" replace /> : <Login />}
      />
      <Route
        path="/register"
        element={isAuthenticated ? <Navigate to="/" replace /> : <Register />}
      />
      <Route
        path="/verify-otp"
        element={isAuthenticated ? <Navigate to="/" replace /> : <VerifyOTP />}
      />

      <Route
        path="/"
        element={
          isAuthenticated ? (
            <ProtectedLayout>
              <Dashboard />
            </ProtectedLayout>
          ) : (
            <Welcome />
          )
        }
      />
      <Route
        path="/expenses"
        element={
          <ProtectedLayout>
            <ExpenseList />
          </ProtectedLayout>
        }
      />
      <Route
        path="/income"
        element={
          <ProtectedLayout>
            <IncomeList />
          </ProtectedLayout>
        }
      />
      <Route
        path="/budgets"
        element={
          <ProtectedLayout>
            <BudgetList />
          </ProtectedLayout>
        }
      />
      <Route
        path="/categories"
        element={
          <ProtectedLayout>
            <CategoryList />
          </ProtectedLayout>
        }
      />
      <Route
        path="/recurring"
        element={
          <ProtectedLayout>
            <RecurringList />
          </ProtectedLayout>
        }
      />
      <Route
        path="/reports"
        element={
          <ProtectedLayout>
            <Reports />
          </ProtectedLayout>
        }
      />
      <Route
        path="/settings"
        element={
          <ProtectedLayout>
            <Settings />
          </ProtectedLayout>
        }
      />

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}

function App() {
  return (
    <Router>
      <AuthProvider>
        <AppRoutes />
      </AuthProvider>
    </Router>
  );
}

export default App;
