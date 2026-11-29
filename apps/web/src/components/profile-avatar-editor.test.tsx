import { cleanup, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, expect, it, vi } from 'vitest';
import { api } from '../api';
import { ProfileAvatarEditor } from './profile-avatar-editor';

vi.mock('../api', async (original) => ({
  ...(await original<typeof import('../api')>()),
  api: vi.fn(),
}));

afterEach(() => {
  cleanup();
  vi.resetAllMocks();
});

it('opens the file chooser, rejects files over 2 MB and saves the next valid selection', async () => {
  const user = userEvent.setup();
  vi.mocked(api).mockResolvedValue({});
  const { container } = render(
    <ProfileAvatarEditor name="Ana Silva" expired={vi.fn()} />,
  );
  const input = container.querySelector<HTMLInputElement>('input[type=file]')!;
  const click = vi.spyOn(input, 'click');
  await user.click(
    screen.getByRole('button', { name: 'Editar foto do perfil' }),
  );
  expect(click).toHaveBeenCalledOnce();
  await user.upload(
    input,
    new File([new Uint8Array(2_000_001)], 'grande.png', { type: 'image/png' }),
  );
  expect(await screen.findByText(/até 2 MB/)).toBeTruthy();
  expect(api).not.toHaveBeenCalled();

  const image = new File(['image'], 'foto.png', { type: 'image/png' });
  await user.upload(input, image);
  expect(await screen.findByText('Imagem salva.')).toBeTruthy();
  expect(api).toHaveBeenCalledWith('/profile/avatar', 'PUT', image);
  await user.click(
    screen.getByRole('button', { name: 'Remover foto do perfil' }),
  );
  expect(await screen.findByText('Imagem removida.')).toBeTruthy();
  expect(api).toHaveBeenLastCalledWith('/profile/avatar', 'DELETE', undefined);
});
