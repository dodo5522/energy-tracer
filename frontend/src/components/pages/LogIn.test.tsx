import { act, cleanup, render, screen } from '@testing-library/react';
import { afterEach, expect, it, vi } from 'vitest';
import LogIn from './LogIn';

const { useSession } = vi.hoisted(() => ({ useSession: vi.fn() }));

vi.mock('#/lib/auth/client', () => ({ authClient: { useSession } }));
vi.mock('#/components/molecules', () => ({
  CardSignIn: () => <div>Sign-in form</div>,
}));
vi.mock('@tanstack/react-router', () => ({
  Navigate: ({ to }: { to: string }) => <div>Navigate: {to}</div>,
}));

afterEach(cleanup);

/**
 * ルートガードに拒否された直後、古いユーザー情報で保護ページに戻るループを防ぐことが目的。
 * ログイン画面の初回描画にキャッシュ済みユーザーを渡し、再取得の完了を遅らせる。
 * 再確認までは待機画面を出し、失効が確認されたらログインフォームを表示することを確かめる。
 */
it('waits for a fresh session before using the cached user to redirect', async () => {
  let finishRecheck: (() => void) | undefined;
  const recheck = new Promise<void>((resolve) => {
    finishRecheck = resolve;
  });
  const refetch = vi.fn(() => recheck);
  useSession.mockReturnValue({
    data: { user: { name: 'Cached user' } },
    refetch,
  });

  const view = render(<LogIn redirectTo="/config" />);
  expect(refetch).toHaveBeenCalledOnce();
  expect(screen.getByRole('progressbar')).toBeTruthy();
  expect(screen.queryByText('Navigate: /config')).toBeNull();

  useSession.mockReturnValue({ data: null, refetch });
  await act(async () => {
    view.rerender(<LogIn redirectTo="/config" />);
    finishRecheck?.();
  });

  expect(screen.getByText('Sign-in form')).toBeTruthy();
  expect(screen.queryByText('Navigate: /config')).toBeNull();
});
