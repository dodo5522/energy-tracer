import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import HeaderUser from './HeaderUser';

const mocks = vi.hoisted(() => ({
  signOut: vi.fn(),
  navigate: vi.fn(),
  onSignedOut: vi.fn(),
}));

vi.mock('#/lib/auth/client', () => ({
  authClient: {
    useSession: () => ({
      data: { user: { name: 'Test user' } },
    }),
    signOut: mocks.signOut,
  },
}));
vi.mock('#/lib/auth/functions', () => ({ hasSession: vi.fn() }));
vi.mock('@tanstack/react-router', () => ({
  useNavigate: () => mocks.navigate,
  useRouterState: () => '/config',
}));

beforeEach(() => vi.resetAllMocks());
afterEach(cleanup);

/**
 * ログアウト成功後にセッション表示と画面遷移を揃えることが目的。
 * 設定ページでサーバーがログアウト成功を返す場面を用意し、
 * メニューを閉じ、復帰先付きでログイン画面へ移ることを確かめる。
 */
it('navigates to login with the current protected page after sign-out', async () => {
  mocks.signOut.mockResolvedValue({ data: { success: true } });

  render(<HeaderUser onSignedOut={mocks.onSignedOut} />);
  fireEvent.click(screen.getByRole('button', { name: 'Sign out' }));

  await vi.waitFor(() => {
    expect(mocks.onSignedOut).toHaveBeenCalledOnce();
    expect(mocks.navigate).toHaveBeenCalledWith({
      to: '/login',
      search: { redirect: '/config' },
      replace: true,
    });
  });
});

/**
 * ログアウト API がエラーを返したときに再試行できることが目的。
 * サーバーエラーの応答を用意し、再試行ボタンとエラー詳細の入口が表示され、
 * メニューや現在のページを維持することを確かめる。
 */
it('keeps the menu and URL when sign-out returns an error', async () => {
  mocks.signOut.mockResolvedValue({ data: null, error: { status: 500 } });

  render(<HeaderUser onSignedOut={mocks.onSignedOut} />);
  fireEvent.click(screen.getByRole('button', { name: 'Sign out' }));

  const retry = await screen.findByRole('button', { name: 'Retry sign out' });
  expect((retry as HTMLButtonElement).disabled).toBe(false);
  expect(screen.getByRole('button', { name: 'エラー詳細' })).toBeTruthy();
  expect(mocks.onSignedOut).not.toHaveBeenCalled();
  expect(mocks.navigate).not.toHaveBeenCalled();
});

/**
 * ログアウト要求が通信中に失敗しても操作を再開できることが目的。
 * サーバー応答が届かず要求が例外になる場面を用意し、
 * ログインへ進まず、押せる再試行ボタンに戻ることを確かめる。
 */
it('enables retry when sign-out cannot reach the server', async () => {
  mocks.signOut.mockRejectedValue(new Error('Network unavailable'));

  render(<HeaderUser onSignedOut={mocks.onSignedOut} />);
  fireEvent.click(screen.getByRole('button', { name: 'Sign out' }));

  const retry = await screen.findByRole('button', { name: 'Retry sign out' });
  expect((retry as HTMLButtonElement).disabled).toBe(false);
  expect(mocks.navigate).not.toHaveBeenCalled();
});
