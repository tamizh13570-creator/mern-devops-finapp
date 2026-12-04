import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import CategoryList from './CategoryList';
import api from '../../utils/api';

jest.mock('../../utils/api', () => ({
  get: jest.fn(),
  post: jest.fn(),
  put: jest.fn(),
  delete: jest.fn(),
}));

describe('CategoryList colour editing', () => {
  const sampleCategories = [
    {
      _id: 'cat-default-1',
      name: 'Food & Dining',
      icon: '🍔',
      color: '#FF6B6B',
      type: 'expense',
      isDefault: true,
    },
    {
      _id: 'cat-custom-1',
      name: 'Pet Care',
      icon: '🐾',
      color: '#10b981',
      type: 'expense',
      isDefault: false,
    },
  ];

  beforeEach(() => {
    jest.clearAllMocks();
    api.get.mockResolvedValue({ data: { data: sampleCategories } });
    api.put.mockImplementation((url, body) =>
      Promise.resolve({ data: { success: true, data: { color: body.color } } })
    );
  });

  test('renders edit colour button for default and custom categories and saves updated colour', async () => {
    render(<CategoryList />);

    const editDefaultBtn = await screen.findByLabelText('Edit colour for Food & Dining');
    const editCustomBtn = screen.getByLabelText('Edit colour for Pet Care');

    expect(editDefaultBtn).toBeInTheDocument();
    expect(editCustomBtn).toBeInTheDocument();

    fireEvent.click(editDefaultBtn);

    expect(screen.getByText('Edit Category Colour')).toBeInTheDocument();
    const hexInput = screen.getByLabelText('Category colour hex code');
    expect(hexInput).toHaveValue('#FF6B6B');

    fireEvent.click(screen.getByLabelText('Select colour #38bdf8'));
    expect(hexInput).toHaveValue('#38bdf8');

    fireEvent.click(screen.getByRole('button', { name: 'Save Colour' }));

    await waitFor(() => {
      expect(api.put).toHaveBeenCalledWith('/categories/cat-default-1', { color: '#38bdf8' });
    });

    await waitFor(() => {
      expect(screen.queryByText('Edit Category Colour')).not.toBeInTheDocument();
    });
  });

  test('shows validation error for invalid hex colour', async () => {
    render(<CategoryList />);

    const editCustomBtn = await screen.findByLabelText('Edit colour for Pet Care');
    fireEvent.click(editCustomBtn);

    const hexInput = screen.getByLabelText('Category colour hex code');
    fireEvent.change(hexInput, { target: { value: 'not-hex' } });
    fireEvent.click(screen.getByRole('button', { name: 'Save Colour' }));

    expect(await screen.findByText(/valid hex colour/i)).toBeInTheDocument();
    expect(api.put).not.toHaveBeenCalled();
  });
});
