import React, { useState, useEffect, useRef } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import api from '../utils/api';

const formatNotifTime = (dateStr) => {
  if (!dateStr) return '';
  const date = new Date(dateStr);
  const diffMs = Date.now() - date.getTime();
  const diffMins = Math.floor(diffMs / 60000);
  if (diffMins < 1) return 'Just now';
  if (diffMins < 60) return `${diffMins} minute${diffMins === 1 ? '' : 's'} ago`;

  const now = new Date();
  const isToday = date.toDateString() === now.toDateString();
  const timePart = date.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' }).toLowerCase();
  if (isToday) return `Today ${timePart}`;

  const weekday = date.toLocaleDateString([], { weekday: 'long' });
  return `${weekday} ${timePart}`;
};

const getNotifIcon = (type) => {
  switch (type) {
    case 'budget_alert':
    case 'budget':
      return 'bi-pie-chart';
    case 'recurring':
      return 'bi-arrow-repeat';
    case 'security':
      return 'bi-shield-check';
    case 'system':
      return 'bi-laptop';
    default:
      return 'bi-bell';
  }
};

const Navbar = ({ isSidebarOpen = false, onToggleSidebar, onToggleMobile, onOpenQuickAdd }) => {
  const { user, logout, updateUser } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [showDropdown, setShowDropdown] = useState(false);
  const [showAllNotifs, setShowAllNotifs] = useState(false);
  const [alertsEnabled, setAlertsEnabled] = useState(() => {
    const saved = localStorage.getItem('finapp_alerts_enabled');
    return saved === null ? true : saved === 'true';
  });
  const [showUserMenu, setShowUserMenu] = useState(false);
  const [uploadingPhoto, setUploadingPhoto] = useState(false);
  const [refreshing, setRefreshing] = useState(false);

  const fileInputRef = useRef(null);
  const userDropdownRef = useRef(null);
  const notifDropdownRef = useRef(null);
  const handleToggle = onToggleSidebar || onToggleMobile;

  useEffect(() => {
    const handleOutsideClick = (e) => {
      if (userDropdownRef.current && !userDropdownRef.current.contains(e.target)) {
        setShowUserMenu(false);
      }
      if (notifDropdownRef.current && !notifDropdownRef.current.contains(e.target)) {
        setShowDropdown(false);
      }
    };
    if (showUserMenu || showDropdown) {
      document.addEventListener('mousedown', handleOutsideClick);
    }
    return () => {
      document.removeEventListener('mousedown', handleOutsideClick);
    };
  }, [showUserMenu, showDropdown]);

  useEffect(() => {
    fetchNotifications();
    const interval = setInterval(fetchNotifications, 30000);
    const syncAlerts = () => {
      const saved = localStorage.getItem('finapp_alerts_enabled');
      setAlertsEnabled(saved === null ? true : saved === 'true');
    };
    window.addEventListener('finapp:alerts-changed', syncAlerts);
    return () => {
      clearInterval(interval);
      window.removeEventListener('finapp:alerts-changed', syncAlerts);
    };
  }, []);

  const fetchNotifications = async () => {
    try {
      const res = await api.get('/notifications');
      setNotifications(res.data.data || []);
      setUnreadCount(res.data.unreadCount || 0);
    } catch (err) {
      // Ignore if offline
    }
  };

  const markAllAsRead = async () => {
    try {
      await api.put('/notifications/all/read');
      setUnreadCount(0);
    } catch (err) {}
  };

  const getAvatarUrl = (avatarPath) => {
    if (!avatarPath) return null;
    if (avatarPath.startsWith('http') || avatarPath.startsWith('data:image')) {
      return avatarPath;
    }
    const baseUrl = (process.env.REACT_APP_API_URL || 'http://localhost:5000/api/v1').replace('/api/v1', '');
    return `${baseUrl}${avatarPath}`;
  };

  const avatarSrc = getAvatarUrl(user?.avatar);

  const toggleAlerts = () => {
    setAlertsEnabled((prev) => {
      const next = !prev;
      localStorage.setItem('finapp_alerts_enabled', String(next));
      window.dispatchEvent(new Event('finapp:alerts-changed'));
      return next;
    });
  };

  const handleNavigateMenu = (path) => {
    setShowUserMenu(false);
    navigate(path);
  };

  const handleRefreshData = async () => {
    setRefreshing(true);
    await fetchNotifications();
    setTimeout(() => {
      setRefreshing(false);
      setShowUserMenu(false);
      window.location.reload();
    }, 250);
  };

  const visibleNotifications = showAllNotifs ? notifications : notifications.slice(0, 5);

  const handlePickImage = () => {
    if (fileInputRef.current) {
      fileInputRef.current.click();
    }
  };

  const handleFileChange = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      alert('Please select an image file (PNG, JPG, JPEG, WEBP, etc.).');
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      alert('Selected image exceeds the 5MB size limit.');
      return;
    }

    setUploadingPhoto(true);

    const reader = new FileReader();
    reader.onload = async (event) => {
      const base64Data = event.target.result;
      try {
        const formData = new FormData();
        formData.append('avatar', file);

        const res = await api.put('/auth/profile', formData, {
          headers: { 'Content-Type': 'multipart/form-data' },
        });

        if (res.data?.data?.user) {
          updateUser(res.data.data.user);
        } else {
          updateUser({ ...user, avatar: base64Data });
        }
      } catch (err) {
        updateUser({ ...user, avatar: base64Data });
      } finally {
        setUploadingPhoto(false);
      }
    };
    reader.readAsDataURL(file);
  };

  return (
    <header className="top-navbar">
      <div className="d-flex align-items-center gap-2 gap-sm-3 min-w-0">
        {/* Menu Toggle Button */}
        <button
          type="button"
          className="btn btn-light d-flex align-items-center gap-2 px-2 px-sm-3 py-1 fw-semibold flex-shrink-0"
          onClick={handleToggle}
          aria-label="Toggle navigation menu"
          aria-expanded={isSidebarOpen}
          style={{ minHeight: '38px' }}
        >
          <i className={`bi ${isSidebarOpen ? 'bi-x-lg' : 'bi-list'}`}></i>
          <span className="nav-menu-label">Menu</span>
        </button>

        <div className="d-flex align-items-center gap-2 min-w-0">
          <span className="small text-muted d-none d-sm-inline flex-shrink-0">Signed in as</span>
          <strong className="small text-dark text-truncate" style={{ maxWidth: '140px' }}>
            {user?.name || 'User'}
          </strong>
          {user?.isDemo && (
            <span className="badge bg-warning text-dark fw-semibold d-none d-sm-inline-block" style={{ fontSize: '0.65rem' }}>
              DEMO
            </span>
          )}
        </div>
      </div>

      <div className="d-flex align-items-center gap-2 gap-sm-3">
        <button
          type="button"
          className="btn btn-primary d-flex align-items-center gap-2 px-3 py-1 fw-semibold"
          onClick={onOpenQuickAdd}
          style={{ minHeight: '36px' }}
        >
          <i className="bi bi-plus-lg"></i>
          <span className="d-none d-md-inline">Add Expense</span>
        </button>

        {/* Notifications */}
        <div className="dropdown position-relative" ref={notifDropdownRef}>
          <button
            type="button"
            className={`nav-bell-btn${showDropdown ? ' active' : ''}`}
            onClick={() => {
              setShowUserMenu(false);
              setShowDropdown(!showDropdown);
              if (!showDropdown && unreadCount > 0) markAllAsRead();
            }}
            aria-label="Notifications"
          >
            <i className="bi bi-bell fs-6"></i>
            {alertsEnabled && (unreadCount > 0 || notifications.some((n) => !n.isRead)) && (
              <span className="nav-bell-dot" aria-hidden="true"></span>
            )}
          </button>

          {showDropdown && (
            <div className="obsidian-popover-card notif-popover">
              <div className="d-flex justify-content-between align-items-center mb-3">
                <h5 className="fw-bold mb-0 text-white" style={{ fontSize: '1.15rem', letterSpacing: '-0.02em' }}>
                  Notifications
                </h5>
                {unreadCount > 0 && (
                  <span
                    className="badge rounded-pill mono-num"
                    style={{ background: 'rgba(216, 255, 0, 0.16)', color: '#d8ff00', fontSize: '0.7rem' }}
                  >
                    {unreadCount} new
                  </span>
                )}
              </div>

              <div style={{ maxHeight: '300px', overflowY: 'auto' }}>
                {!alertsEnabled ? (
                  <div className="notif-item-row">
                    <div className="notif-lime-badge">
                      <i className="bi bi-bell-slash"></i>
                    </div>
                    <div className="min-w-0">
                      <div className="text-white small" style={{ lineHeight: 1.4 }}>
                        Alerts are currently paused. Turn on the switch below to resume notifications.
                      </div>
                      <div className="text-muted mt-1" style={{ fontSize: '0.72rem' }}>
                        Paused
                      </div>
                    </div>
                  </div>
                ) : notifications.length === 0 ? (
                  <div className="notif-item-row">
                    <div className="notif-lime-badge">
                      <i className="bi bi-check2-circle"></i>
                    </div>
                    <div className="min-w-0">
                      <div className="text-white small" style={{ lineHeight: 1.4 }}>
                        You’re all caught up! Budget alerts and recurring activity will appear here.
                      </div>
                      <div className="text-muted mt-1" style={{ fontSize: '0.72rem' }}>
                        Just now
                      </div>
                    </div>
                  </div>
                ) : (
                  visibleNotifications.map((n) => (
                    <div key={n._id} className="notif-item-row">
                      <div className="notif-lime-badge">
                        <i className={`bi ${getNotifIcon(n.type)}`}></i>
                      </div>
                      <div className="min-w-0 flex-grow-1">
                        <div className="text-white" style={{ fontSize: '0.84rem', lineHeight: 1.38 }}>
                          {n.message || n.title}
                        </div>
                        <div className="text-muted mt-1" style={{ fontSize: '0.72rem' }}>
                          {formatNotifTime(n.createdAt)}
                        </div>
                      </div>
                    </div>
                  ))
                )}
              </div>

              {notifications.length > 5 && alertsEnabled && (
                <div className="mt-2 pt-1">
                  <button
                    type="button"
                    className="notif-view-all-btn"
                    onClick={() => setShowAllNotifs((prev) => !prev)}
                  >
                    {showAllNotifs ? 'Show Fewer Notifications' : 'View All Notifications'}
                  </button>
                </div>
              )}

              <div
                className="mt-3 pt-3 d-flex align-items-center justify-content-between gap-2"
                style={{ borderTop: '1px solid rgba(255, 255, 255, 0.08)' }}
              >
                <div className="d-flex align-items-center gap-2 min-w-0">
                  <div className="notif-lime-badge" style={{ width: '34px', height: '34px', fontSize: '0.9rem' }}>
                    <i className="bi bi-megaphone"></i>
                  </div>
                  <div className="min-w-0">
                    <div className="fw-semibold text-white small">Alerts</div>
                    <div className="text-muted text-truncate" style={{ fontSize: '0.7rem' }}>
                      Last activities, New updates
                    </div>
                  </div>
                </div>
                <button
                  type="button"
                  role="switch"
                  aria-checked={alertsEnabled}
                  aria-label="Toggle alerts"
                  className={`violet-switch${alertsEnabled ? ' on' : ''}`}
                  onClick={toggleAlerts}
                >
                  <span className="violet-switch-thumb" />
                </button>
              </div>
            </div>
          )}
        </div>

        {/* User Avatar & Profile Menu */}
        <div className="dropdown position-relative" ref={userDropdownRef}>
          <button
            type="button"
            className="nav-profile-trigger"
            onClick={() => {
              setShowDropdown(false);
              setShowUserMenu(!showUserMenu);
            }}
            aria-label="User profile details"
            aria-expanded={showUserMenu}
          >
            {avatarSrc ? (
              <img
                src={avatarSrc}
                alt={user?.name || 'User'}
                className="rounded-circle object-fit-cover flex-shrink-0"
                style={{
                  width: '40px',
                  height: '40px',
                  border: '1px solid rgba(255, 255, 255, 0.18)',
                }}
              />
            ) : (
              <div
                className="rounded-circle d-flex align-items-center justify-content-center fw-bold flex-shrink-0"
                style={{
                  width: '40px',
                  height: '40px',
                  fontSize: '0.95rem',
                  background: '#171a23',
                  color: '#d8ff00',
                  border: '1px solid rgba(216, 255, 0, 0.35)',
                }}
              >
                {user?.name ? user.name.charAt(0).toUpperCase() : 'U'}
              </div>
            )}

            <div className="d-none d-sm-block min-w-0" style={{ maxWidth: '140px' }}>
              <div className="fw-semibold text-white text-truncate" style={{ fontSize: '0.88rem', lineHeight: 1.2 }}>
                {user?.name || 'User'}
              </div>
              <div className="text-muted text-truncate" style={{ fontSize: '0.72rem', lineHeight: 1.2 }}>
                {user?.email || 'FinApp Ledger'}
              </div>
            </div>

            <span className="nav-profile-chevron">
              <i className={`bi ${showUserMenu ? 'bi-chevron-up' : 'bi-chevron-down'}`}></i>
            </span>
          </button>

          {showUserMenu && (
            <div className="obsidian-popover-card profile-popover">
              <div
                className="d-flex align-items-center justify-content-between gap-2 pb-3 mb-3"
                style={{ borderBottom: '1px solid rgba(255, 255, 255, 0.1)' }}
              >
                <div className="min-w-0">
                  <div className="fw-bold text-white text-truncate" style={{ fontSize: '1.05rem' }}>
                    {user?.name || 'User'}
                  </div>
                  <div className="text-muted text-truncate" style={{ fontSize: '0.8rem' }}>
                    {user?.email || 'user@finapp.com'}
                  </div>
                </div>

                <button
                  type="button"
                  onClick={handlePickImage}
                  disabled={uploadingPhoto}
                  title="Change profile photo"
                  aria-label="Change profile photo"
                  className="btn btn-sm p-0 d-flex align-items-center justify-content-center flex-shrink-0"
                  style={{
                    width: '32px',
                    height: '32px',
                    borderRadius: '10px',
                    background: 'rgba(255, 255, 255, 0.06)',
                    border: '1px solid rgba(255, 255, 255, 0.1)',
                    color: '#d4d4d8',
                  }}
                >
                  <i className={`bi ${uploadingPhoto ? 'bi-hourglass-split' : 'bi-camera'}`}></i>
                </button>
              </div>

              <input
                type="file"
                ref={fileInputRef}
                onChange={handleFileChange}
                accept="image/*"
                style={{ display: 'none' }}
              />

              <div className="d-flex flex-column gap-1 mb-3">
                <button
                  type="button"
                  className={`profile-menu-item${location.pathname === '/settings' ? ' active' : ''}`}
                  onClick={() => handleNavigateMenu('/settings')}
                >
                  <i className="bi bi-person"></i>
                  <span>Account</span>
                </button>

                <button
                  type="button"
                  className={`profile-menu-item${location.pathname === '/budgets' ? ' active' : ''}`}
                  onClick={() => handleNavigateMenu('/budgets')}
                >
                  <i className="bi bi-life-preserver"></i>
                  <span>Budgets &amp; Alerts</span>
                </button>

                <button
                  type="button"
                  className={`profile-menu-item${location.pathname === '/categories' ? ' active' : ''}`}
                  onClick={() => handleNavigateMenu('/categories')}
                >
                  <i className="bi bi-heart"></i>
                  <span>Categories</span>
                </button>

                {user?.isDemo ? (
                  <button
                    type="button"
                    className={`profile-menu-item${location.pathname === '/register' ? ' active' : ''}`}
                    onClick={() => handleNavigateMenu('/register')}
                  >
                    <i className="bi bi-gem"></i>
                    <span>Upgrade Account</span>
                  </button>
                ) : (
                  <button
                    type="button"
                    className={`profile-menu-item${location.pathname === '/reports' ? ' active' : ''}`}
                    onClick={() => handleNavigateMenu('/reports')}
                  >
                    <i className="bi bi-gem"></i>
                    <span>Export Reports</span>
                  </button>
                )}

                <button
                  type="button"
                  className="profile-menu-item"
                  onClick={handleRefreshData}
                  disabled={refreshing}
                >
                  <i className={`bi bi-arrow-clockwise${refreshing ? ' spin' : ''}`}></i>
                  <span>{refreshing ? 'Refreshing...' : 'Refresh Data'}</span>
                </button>
              </div>

              <button
                type="button"
                className="profile-logout-btn"
                onClick={() => {
                  setShowUserMenu(false);
                  logout();
                }}
              >
                Logout
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
};

export default Navbar;
