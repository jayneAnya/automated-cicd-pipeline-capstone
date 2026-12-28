import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import App from '../../src/App.jsx';

const offline = () => Promise.reject(new Error('offline'));
beforeEach(() => vi.stubGlobal('fetch', vi.fn(offline)));
afterEach(() => vi.unstubAllGlobals());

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

  it('loads the checks from the API on a first visit', async () => {
    fetch.mockImplementation(async () => Response.json({ checks: [{ id: 'x', label: 'From the API' }] }));
    render(<App />);
    expect(await screen.findByLabelText('From the API')).toBeInTheDocument();
    expect(screen.getAllByRole('checkbox')).toHaveLength(1);
  });

  it('keeps a saved list instead of asking the API', () => {
    localStorage.setItem('release-checklist', JSON.stringify([{ id: 's', label: 'Saved', done: true }]));
    render(<App />);
    expect(screen.getByLabelText('Saved')).toBeChecked();
    expect(fetch).not.toHaveBeenCalled();
  });

  it('shows which build is running', () => {
    render(<App />);
    expect(screen.getByTestId('environment')).toHaveTextContent('development');
    expect(screen.getByTestId('commit')).toHaveTextContent('local');
  });
});
