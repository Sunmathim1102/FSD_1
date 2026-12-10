import React from 'react';
import { act, cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import App from './App.jsx';
import { supabase } from './lib/supabase.js';

vi.mock('./lib/supabase.js', () => ({
  supabase: { from: vi.fn() },
}));

describe('contact form', () => {
  let insert;

  afterEach(cleanup);

  beforeEach(() => {
    insert = vi.fn().mockResolvedValue({ error: null });
    supabase.from.mockReturnValue({ insert });
  });

  function renderAndSubmit() {
    render(<App />);
    fireEvent.submit(screen.getByLabelText('Your name').closest('form'));
  }

  it('rejects an empty submission without calling Supabase', () => {
    renderAndSubmit();

    expect(screen.getByRole('alert')).toHaveTextContent('Please complete all fields');
    expect(supabase.from).not.toHaveBeenCalled();
    expect(insert).not.toHaveBeenCalled();
  });

  it('rejects an invalid email before calling Supabase', () => {
    render(<App />);
    fireEvent.change(screen.getByLabelText('Your name'), { target: { value: 'Alex' } });
    fireEvent.change(screen.getByLabelText('Email address'), { target: { value: 'not-an-email' } });
    fireEvent.change(screen.getByLabelText('Your message'), { target: { value: 'Hello' } });
    fireEvent.submit(screen.getByLabelText('Your name').closest('form'));

    expect(screen.getByRole('alert')).toHaveTextContent('valid email address');
    expect(supabase.from).not.toHaveBeenCalled();
  });

  it('inserts trimmed name, email, and message on valid submission', async () => {
    render(<App />);
    fireEvent.change(screen.getByLabelText('Your name'), { target: { value: ' Alex ' } });
    fireEvent.change(screen.getByLabelText('Email address'), { target: { value: ' alex@example.com ' } });
    fireEvent.change(screen.getByLabelText('Your message'), { target: { value: ' Hello there ' } });
    fireEvent.submit(screen.getByLabelText('Your name').closest('form'));

    await waitFor(() => expect(insert).toHaveBeenCalledWith({
      name: 'Alex',
      email: 'alex@example.com',
      message: 'Hello there',
    }));
    expect(supabase.from).toHaveBeenCalledWith('contact_messages');
  });

  it('shows success and clears all fields after inserting', async () => {
    render(<App />);
    fireEvent.change(screen.getByLabelText('Your name'), { target: { value: 'Alex' } });
    fireEvent.change(screen.getByLabelText('Email address'), { target: { value: 'alex@example.com' } });
    fireEvent.change(screen.getByLabelText('Your message'), { target: { value: 'Hello' } });
    fireEvent.submit(screen.getByLabelText('Your name').closest('form'));

    expect(await screen.findByRole('status')).toHaveTextContent('Message sent successfully');
    expect(screen.getByLabelText('Your name')).toHaveValue('');
    expect(screen.getByLabelText('Email address')).toHaveValue('');
    expect(screen.getByLabelText('Your message')).toHaveValue('');
  });

  it('shows a helpful error when Supabase returns an insert error', async () => {
    insert.mockResolvedValue({ error: new Error('insert denied') });
    render(<App />);
    fireEvent.change(screen.getByLabelText('Your name'), { target: { value: 'Alex' } });
    fireEvent.change(screen.getByLabelText('Email address'), { target: { value: 'alex@example.com' } });
    fireEvent.change(screen.getByLabelText('Your message'), { target: { value: 'Hello' } });
    fireEvent.submit(screen.getByLabelText('Your name').closest('form'));

    expect(await screen.findByRole('alert')).toHaveTextContent('couldn’t send your message');
  });

  it('shows loading and prevents duplicate submissions until the request finishes', async () => {
    let resolveInsert;
    insert.mockReturnValue(new Promise((resolve) => {
      resolveInsert = resolve;
    }));
    render(<App />);
    fireEvent.change(screen.getByLabelText('Your name'), { target: { value: 'Alex' } });
    fireEvent.change(screen.getByLabelText('Email address'), { target: { value: 'alex@example.com' } });
    fireEvent.change(screen.getByLabelText('Your message'), { target: { value: 'Hello' } });
    const form = screen.getByLabelText('Your name').closest('form');

    fireEvent.submit(form);
    expect(screen.getByRole('button', { name: /sending/i })).toBeDisabled();
    fireEvent.submit(form);
    expect(insert).toHaveBeenCalledTimes(1);

    await act(async () => resolveInsert({ error: null }));
    await waitFor(() => expect(screen.getByRole('button', { name: /send message/i })).toBeEnabled());
  });
});
