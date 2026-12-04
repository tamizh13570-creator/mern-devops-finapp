import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import ExpenseModal from './ExpenseModal';
import api from '../../utils/api';

jest.mock('../../utils/api', () => ({
  get: jest.fn(),
  post: jest.fn(),
  put: jest.fn(),
}));

describe('ExpenseModal enhanced UI', () => {
  jest.setTimeout(15000);
  const categories = [
    { _id: 'cat-1', name: 'Food & Dining', icon: '🍔', color: '#FF6B6B' },
    { _id: 'cat-2', name: 'Education', icon: '📚', color: '#BB8FCE' },
  ];

  beforeEach(() => {
    jest.clearAllMocks();
    api.get.mockResolvedValue({ data: { data: categories } });
    api.post.mockResolvedValue({ data: { success: true } });
  });

  test('supports quick amount presets, category chips, payment pills, and saves expense', async () => {
    const onSuccess = jest.fn();
    const onClose = jest.fn();

    render(<ExpenseModal isOpen={true} onClose={onClose} onSuccess={onSuccess} />);

    expect(await screen.findByText('Food & Dining')).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: '+₹500' }));
    expect(screen.getByLabelText('Amount (INR)')).toHaveValue(500);

    fireEvent.click(screen.getByRole('button', { name: /Education/i }));
    fireEvent.click(screen.getByRole('button', { name: /Cash/i }));

    fireEvent.change(screen.getByPlaceholderText(/office, trip, food/i), {
      target: { value: 'books, study' },
    });
    expect(screen.getByText('#books')).toBeInTheDocument();
    expect(screen.getByText('#study')).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: /Save Expense/i }));

    await waitFor(() => {
      expect(api.post).toHaveBeenCalledTimes(1);
    });
    expect(onSuccess).toHaveBeenCalledTimes(1);
    expect(onClose).toHaveBeenCalledTimes(1);
  });
});
