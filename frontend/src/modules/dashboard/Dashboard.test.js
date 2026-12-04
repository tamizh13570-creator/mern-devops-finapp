import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import Dashboard from './Dashboard';
import api from '../../utils/api';

jest.mock(
  'react-router-dom',
  () => ({
    Link: ({ children, to, ...rest }) => (
      <a href={to} {...rest}>
        {children}
      </a>
    ),
    useNavigate: () => jest.fn(),
  }),
  { virtual: true }
);

jest.mock('../../context/AuthContext', () => ({
  useAuth: () => ({
    user: { name: 'Demo Guest', email: 'demo@finapp.com', currency: 'INR' },
  }),
}));

jest.mock('../../utils/api', () => ({
  get: jest.fn(),
  post: jest.fn(),
}));

describe('Dashboard Smart Banking UI', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    api.get.mockImplementation((url) => {
      if (url.startsWith('/dashboard')) {
        return Promise.resolve({
          data: {
            data: {
              summary: {
                totalIncome: 87000,
                totalSpent: 26500,
                savings: 60500,
                savingsRate: 70,
                expenseCount: 6,
                incomeCount: 2,
                currency: 'INR',
              },
              monthlyTrends: [
                { month: 'Nov 26', expense: 18000, income: 75000 },
                { month: 'Dec 26', expense: 26500, income: 87000 },
              ],
              categoryBreakdown: [
                { categoryId: 'c1', name: 'Food & Dining', icon: '🍔', color: '#FF6B6B', amount: 4500 },
              ],
              budgets: [
                {
                  _id: 'b1',
                  category: { name: 'Food & Dining', icon: '🍔', color: '#FF6B6B' },
                  budgetAmount: 10000,
                  spent: 4500,
                  percentage: 45,
                  status: 'safe',
                },
              ],
              recentTransactions: [
                {
                  _id: 't1',
                  type: 'expense',
                  title: 'Food & Dining',
                  subtitle: 'Dinner',
                  icon: '🍔',
                  color: '#FF6B6B',
                  amount: 1200,
                  date: new Date().toISOString(),
                },
              ],
            },
          },
        });
      }
      return Promise.resolve({ data: { data: [] } });
    });
  });

  test('renders Statistic, Earning, Spending, Virtual Card, and right-rail tabs', async () => {
    render(<Dashboard onOpenQuickAdd={jest.fn()} />);

    expect(await screen.findByText('Statistic')).toBeInTheDocument();
    expect(screen.getAllByText('Earning').length).toBeGreaterThanOrEqual(2);
    expect(screen.getAllByText('Spending').length).toBeGreaterThanOrEqual(2);
    expect(screen.getByText('Net balance')).toBeInTheDocument();
    expect(screen.getByText('Monthly payment')).toBeInTheDocument();

    // Switch statistic tab
    fireEvent.click(screen.getByRole('button', { name: 'Net Flow' }));

    // Toggle privacy mask
    fireEvent.click(screen.getByLabelText('Hide account details'));
    expect(screen.getAllByText('••••••').length).toBeGreaterThan(0);

    // Switch right-rail tab to Budgets
    fireEvent.click(screen.getByRole('button', { name: 'Budgets' }));
    expect(screen.getByText('45%')).toBeInTheDocument();
  });
});
