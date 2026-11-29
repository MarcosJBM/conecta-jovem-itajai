import { cleanup, render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, expect, it, vi } from 'vitest';
import { api } from '../api';
import { NotificationBell } from './notification-bell';

vi.mock('../api', async (original) => ({
  ...(await original<typeof import('../api')>()),
  api: vi.fn(),
}));
afterEach(() => {
  cleanup();
  vi.resetAllMocks();
});

it('updates the unread badge for individual and bulk reads', async () => {
  const user = userEvent.setup();
  const items = [
    {
      id: '1',
      jobTitle: 'Vaga A',
      newStatus: 'APPROVED',
      changedAt: '2026-11-28T12:00:00Z',
      readAt: null as string | null,
    },
    {
      id: '2',
      jobTitle: 'Vaga B',
      newStatus: 'REJECTED',
      changedAt: '2026-11-28T12:00:00Z',
      readAt: null as string | null,
    },
  ];
  vi.mocked(api).mockImplementation(async (_path, method, body) => {
    if (method === 'PATCH') {
      const id = (body as { id?: string }).id;
      for (const item of items)
        if (!id || item.id === id) item.readAt = '2026-11-28T12:00:00Z';
      return {};
    }
    return {
      unread: items.filter((item) => !item.readAt).length,
      items: structuredClone(items),
      totalPages: 1,
    };
  });
  render(<NotificationBell expired={vi.fn()} />);
  await user.click(
    await screen.findByRole('button', { name: 'Notificações (2 não lidas)' }),
  );
  await user.click(
    await screen.findByRole('button', {
      name: 'Marcar notificação de Vaga A como lida',
    }),
  );
  await waitFor(() =>
    expect(
      screen.getByRole('button', { name: 'Notificações (1 não lidas)' }),
    ).toBeTruthy(),
  );
  await user.click(
    screen.getByRole('button', { name: 'Marcar todas como lidas' }),
  );
  expect(
    await screen.findByRole('button', { name: 'Notificações' }),
  ).toBeTruthy();
  expect(screen.queryByRole('button', { name: /não lidas/ })).toBeNull();
});
