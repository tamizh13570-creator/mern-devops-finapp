import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import Navbar from './Navbar';
import api from '../utils/api';

const mockNavigate = jest.fn();
jest.mock(
  'react-router-dom',
  () => ({
    useNavigate: () => mockNavigate,
    useLocation: () => ({ pathname: '/' }),
  }),
  { virtual: true }
);

const mockLogout = jest.fn();
const mockUpdateUser = jest.fn();

jest.mock('../context/AuthContext', () => ({
  useAuth: () => ({
    user: { name: 'Demo Guest', email: 'demo@finapp.com', isDemo: true },
    logout: mockLogout,
    updateUser: mockUpdateUser,
  }),
}));

jest.mock('../utils/api', () => ({
  get: jest.fn(),
  put: jest.fn(),
}));

describe('Navbar profile and notifications UI', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    localStorage.clear();
    api.get.mockResolvedValue({
      data: {
        unreadCount: 1,
        data: [
          {
            _id: 'n1',
            type: 'budget_alert',
            title: 'Budget Alert!',
            message: 'You have used 85% of your Food & Dining budget.',
            isRead: false,
            createdAt: new Date().toISOString(),
          },
        ],
      },
    });
    api.put.mockResolvedValue({ data: { success: true } });
  });

  test('opens notifications popover and toggles alerts switch', async () => {
    render(<Navbar />);

    const bellBtn = screen.getByLabelText('Notifications');
    fireEvent.click(bellBtn);

    expect(await screen.findByText('Notifications')).toBeInTheDocument();
    expect(
      await screen.findByText(/85% of your Food & Dining budget/i)
    ).toBeInTheDocument();

    const alertsSwitch = screen.getByRole('switch', { name: 'Toggle alerts' });
    expect(alertsSwitch).toHaveAttribute('aria-checked', 'true');
    fireEvent.click(alertsSwitch);
    expect(alertsSwitch).toHaveAttribute('aria-checked', 'false');
    expect(screen.getByText(/Alerts are currently paused/i)).toBeInTheDocument();
  });

  test('opens profile popover and triggers logout', async () => {
    render(<Navbar />);

    fireEvent.click(screen.getByLabelText('User profile details'));

    expect(screen.getByRole('button', { name: 'Account' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Upgrade Account' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Refresh Data' })).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: 'Logout' }));
    await waitFor(() => {
      expect(mockLogout).toHaveBeenCalledTimes(1);
    });
  });
});
