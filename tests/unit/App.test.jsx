import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import App from '../../src/App.jsx';

describe('App', () => {
  it('becomes ready once every check is ticked', async () => {
    render(<App />);
    expect(screen.getByRole('status')).toHaveTextContent('0 of 4 checks done');
    for (const box of screen.getAllByRole('checkbox')) await userEvent.click(box);
    expect(screen.getByRole('status')).toHaveTextContent('Ready to ship');
  });

  it('adds and removes a check', async () => {
    render(<App />);
    await userEvent.type(screen.getByLabelText('New check'), 'Changelog written{Enter}');
    expect(screen.getByLabelText('Changelog written')).toBeInTheDocument();
    expect(screen.getByLabelText('New check')).toHaveValue('');
    await userEvent.click(screen.getByRole('button', { name: 'Remove Changelog written' }));
    expect(screen.queryByLabelText('Changelog written')).not.toBeInTheDocument();
  });

  it('shows which build is running', () => {
    render(<App />);
    expect(screen.getByTestId('environment')).toHaveTextContent('development');
    expect(screen.getByTestId('commit')).toHaveTextContent('local');
  });
});
