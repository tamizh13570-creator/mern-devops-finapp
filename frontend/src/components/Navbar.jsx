import React, { useState, useEffect, useRef } from 'react';
import { useAuth } from '../context/AuthContext';
import api from '../utils/api';

const Navbar = ({ isSidebarOpen = false, onToggleSidebar, onToggleMobile, onOpenQuickAdd }) => {
  const { user, logout, updateUser } = useAuth();
  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [showDropdown, setShowDropdown] = useState(false);
  const [showUserMenu, setShowUserMenu] = useState(false);
  const [uploadingPhoto, setUploadingPhoto] = useState(false);
  const [currentTime, setCurrentTime] = useState(new Date());

  const fileInputRef = useRef(null);
  const userDropdownRef = useRef(null);
  const notifDropdownRef = useRef(null);
  const handleToggle = onToggleSidebar || onToggleMobile;

  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentTime(new Date());
    }, 1000);
    return () => clearInterval(timer);
  }, []);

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
    return () => clearInterval(interval);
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

  const formattedDate = currentTime.toLocaleDateString(undefined, {
    weekday: 'short',
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });

  const formattedTime = currentTime.toLocaleTimeString(undefined, {
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: true,
  });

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
      <div className="d-flex align-items-center gap-2 gap-sm-3">
        {/* Menu Toggle Button */}
        <button
          type="button"
          className="btn btn-light d-flex align-items-center gap-2 px-3 py-1 fw-semibold"
          onClick={handleToggle}
          aria-label="Toggle navigation menu"
          aria-expanded={isSidebarOpen}
          style={{ minHeight: '38px' }}
        >
          <i className={`bi ${isSidebarOpen ? 'bi-x-lg' : 'bi-list'}`}></i>
          <span>Menu</span>
        </button>

        <div className="d-flex align-items-center gap-2">
          <span className="small text-muted d-none d-sm-inline">Signed in as</span>
          <strong className="small text-dark">{user?.name || 'User'}</strong>
          {user?.isDemo && (
            <span className="badge bg-warning text-dark fw-semibold" style={{ fontSize: '0.65rem' }}>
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
            className="btn btn-light position-relative p-0 d-flex align-items-center justify-content-center"
            onClick={() => {
              setShowDropdown(!showDropdown);
              if (!showDropdown && unreadCount > 0) markAllAsRead();
            }}
            style={{ width: '38px', height: '38px' }}
            aria-label="Notifications"
          >
            <i className="bi bi-bell"></i>
            {unreadCount > 0 && (
              <span
                className="position-absolute top-0 start-100 translate-middle badge rounded-pill bg-danger"
                style={{ fontSize: '0.65rem' }}
              >
                {unreadCount}
              </span>
            )}
          </button>

          {showDropdown && (
            <div
              className="dropdown-menu dropdown-menu-end show p-0"
              style={{
                width: '320px',
                maxWidth: 'calc(100vw - 32px)',
                position: 'absolute',
                top: '46px',
                right: '0',
                zIndex: 1050,
              }}
            >
              <div
                className="p-3 d-flex justify-content-between align-items-center"
                style={{ borderBottom: '1px solid rgba(255,255,255,0.08)' }}
              >
                <span className="fw-semibold small text-dark">Notifications</span>
                {unreadCount > 0 && (
                  <span className="badge bg-danger">{unreadCount} new</span>
                )}
              </div>
              <div style={{ maxHeight: '280px', overflowY: 'auto' }}>
                {notifications.length === 0 ? (
                  <div className="p-4 text-center text-muted small">
                    <i className="bi bi-check2-circle fs-4 text-primary d-block mb-1"></i>
                    No new notifications.
                  </div>
                ) : (
                  notifications.map((n) => (
                    <div
                      key={n._id}
                      className="p-3"
                      style={{
                        borderBottom: '1px solid rgba(255,255,255,0.06)',
                        background: !n.isRead ? 'rgba(16, 185, 129, 0.06)' : 'transparent',
                      }}
                    >
                      <div className="fw-semibold small text-dark">{n.title}</div>
                      <div className="small text-muted">{n.message}</div>
                      <div className="text-end text-muted mono-num mt-1" style={{ fontSize: '0.7rem' }}>
                        {new Date(n.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          )}
        </div>

        {/* User Avatar & Profile Menu */}
        <div className="dropdown position-relative" ref={userDropdownRef}>
          <button
            type="button"
            className="rounded-circle p-0 border-0 d-flex align-items-center justify-content-center"
            onClick={() => setShowUserMenu(!showUserMenu)}
            style={{
              width: '38px',
              height: '38px',
              cursor: 'pointer',
              background: 'transparent',
              outline: 'none',
            }}
            aria-label="User profile details"
          >
            {avatarSrc ? (
              <img
                src={avatarSrc}
                alt={user?.name || 'User'}
                className="rounded-circle object-fit-cover"
                style={{
                  width: '38px',
                  height: '38px',
                  border: '1px solid rgba(255, 255, 255, 0.2)',
                }}
              />
            ) : (
              <div
                className="rounded-circle d-flex align-items-center justify-content-center fw-bold"
                style={{
                  width: '38px',
                  height: '38px',
                  fontSize: '0.9rem',
                  background: '#171a23',
                  color: '#10b981',
                  border: '1px solid rgba(16, 185, 129, 0.4)',
                }}
              >
                {user?.name ? user.name.charAt(0).toUpperCase() : 'U'}
              </div>
            )}
          </button>

          {showUserMenu && (
            <div
              className="user-profile-dropdown"
              style={{
                position: 'absolute',
                top: '46px',
                right: '0',
                width: '300px',
                maxWidth: 'calc(100vw - 32px)',
                background: '#11131a',
                border: '1px solid rgba(255, 255, 255, 0.14)',
                borderRadius: '16px',
                boxShadow: '0 20px 50px rgba(0, 0, 0, 0.7)',
                padding: '20px',
                zIndex: 1060,
                color: '#f4f4f5',
              }}
            >
              <div className="d-flex flex-column align-items-center text-center mb-3">
                <div
                  className="position-relative mb-2"
                  style={{ cursor: 'pointer' }}
                  onClick={handlePickImage}
                  title="Choose profile photo"
                >
                  {avatarSrc ? (
                    <img
                      src={avatarSrc}
                      alt="Profile Avatar"
                      className="rounded-circle object-fit-cover"
                      style={{
                        width: '72px',
                        height: '72px',
                        border: '2px solid rgba(16, 185, 129, 0.6)',
                      }}
                    />
                  ) : (
                    <div
                      className="rounded-circle d-flex align-items-center justify-content-center fw-bold"
                      style={{
                        width: '72px',
                        height: '72px',
                        fontSize: '1.8rem',
                        background: '#171a23',
                        color: '#10b981',
                        border: '2px solid rgba(16, 185, 129, 0.4)',
                      }}
                    >
                      {user?.name ? user.name.charAt(0).toUpperCase() : 'U'}
                    </div>
                  )}

                  <div
                    className="position-absolute bottom-0 end-0 rounded-circle d-flex align-items-center justify-content-center"
                    style={{
                      width: '24px',
                      height: '24px',
                      fontSize: '0.72rem',
                      background: '#f4f4f5',
                      color: '#090a0f',
                      border: '2px solid #11131a',
                    }}
                  >
                    <i className="bi bi-camera-fill"></i>
                  </div>
                </div>

                <input
                  type="file"
                  ref={fileInputRef}
                  onChange={handleFileChange}
                  accept="image/*"
                  style={{ display: 'none' }}
                />

                <button
                  type="button"
                  className="btn btn-sm btn-link text-decoration-none p-0 mb-2"
                  onClick={handlePickImage}
                  disabled={uploadingPhoto}
                  style={{ color: '#10b981', fontSize: '0.78rem' }}
                >
                  {uploadingPhoto ? 'Saving Photo...' : 'Change Photo'}
                </button>

                <h6 className="fw-bold mb-0 text-dark">{user?.name || 'User'}</h6>
                <span className="text-muted small text-truncate d-block w-100" style={{ fontSize: '0.78rem' }}>
                  {user?.email || 'user@finapp.com'}
                </span>
              </div>

              <div
                className="p-2 px-3 rounded-3 mb-3"
                style={{
                  background: '#171a23',
                  border: '1px solid rgba(255, 255, 255, 0.08)',
                }}
              >
                <div className="d-flex align-items-center justify-content-between mb-1">
                  <span className="text-muted small">Date</span>
                  <strong className="text-dark small mono-num">{formattedDate}</strong>
                </div>
                <div className="d-flex align-items-center justify-content-between">
                  <span className="text-muted small">Time</span>
                  <strong className="text-dark small mono-num">{formattedTime}</strong>
                </div>
              </div>

              <button
                type="button"
                className="btn btn-outline-danger w-100 d-flex align-items-center justify-content-center gap-2 py-2 fw-semibold"
                onClick={() => {
                  setShowUserMenu(false);
                  logout();
                }}
              >
                <i className="bi bi-box-arrow-right"></i>
                <span>Sign Out</span>
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
};

export default Navbar;
