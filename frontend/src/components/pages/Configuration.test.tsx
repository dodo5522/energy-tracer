import { cleanup, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import Configuration from './Configuration';

const mocks = vi.hoisted(() => ({
  useSession: vi.fn(),
  useQuery: vi.fn(),
  refetchSession: vi.fn().mockResolvedValue(undefined),
}));

vi.mock('#/lib/auth/client', () => ({
  authClient: { useSession: mocks.useSession },
}));
vi.mock('#/lib/energy/generation/functions', () => ({ getLabels: vi.fn() }));
vi.mock('@tanstack/react-query', () => ({ useQuery: mocks.useQuery }));
vi.mock('@tanstack/react-router', () => ({
  Navigate: ({ to }: { to: string }) => <div>Navigate: {to}</div>,
}));

const search = { redirect: '/config' };
const user = { name: 'Test user' };

beforeEach(() => {
  vi.clearAllMocks();
  mocks.useSession.mockReturnValue({
    data: { user },
    error: null,
    isPending: false,
    isRefetching: false,
    refetch: mocks.refetchSession,
  });
  mocks.useQuery.mockReturnValue({
    data: { labels: [], error: 'UNAUTHORIZED' },
    dataUpdatedAt: 1,
    isFetchedAfterMount: true,
    error: null,
    isPending: false,
    isFetching: false,
    refetch: vi.fn(),
  });
});

afterEach(cleanup);

/**
 * サーバーから未認証が返った場面で、ブラウザに残るユーザー情報を再確認することが目的。
 * ログイン済み表示のままラベル取得が拒否された状態を用意し、
 * セッションを1回取得し直すことと、その結果が出る前にログイン画面へ移らないことを確かめる。
 */
it('rechecks an unauthorized session before sending a cached user to login', () => {
  render(<Configuration search={search} />);
  expect(mocks.refetchSession).toHaveBeenCalledTimes(1);
  expect(screen.queryByText('Navigate: /login')).toBeNull();
});

/**
 * セッションの失効を確認してからログイン画面へ案内することが目的。
 * ラベル取得が拒否された後、セッションの再取得がエラーなしで空になった状態を用意し、
 * ログイン画面への遷移が表示されることを確かめる。
 */
it('navigates to login when the session recheck confirms there is no user', () => {
  const view = render(<Configuration search={search} />);
  mocks.useSession.mockReturnValue({
    ...mocks.useSession(),
    data: null,
  });
  view.rerender(<Configuration search={search} />);
  expect(screen.getByText('Navigate: /login')).toBeTruthy();
});

/**
 * セッション確認の通信障害と失効を区別することが目的。
 * ラベル取得の拒否後、セッション再取得が通信エラーで終わった状態を用意し、
 * ログイン画面へ移らず、確認エラーが表示され、再取得が自動で繰り返されないことを確かめる。
 */
it('shows an error instead of navigating when the session recheck fails', () => {
  const view = render(<Configuration search={search} />);
  mocks.useSession.mockReturnValue({
    ...mocks.useSession(),
    data: null,
    error: new Error('Network unavailable'),
  });
  view.rerender(<Configuration search={search} />);
  expect(screen.queryByText('Navigate: /login')).toBeNull();
  expect(screen.getByText(/ログイン状態を確認できませんでした。/)).toBeTruthy();
  expect(mocks.refetchSession).toHaveBeenCalledTimes(1);
});

/**
 * 再確認の進み具合を表示し、次の拒否も検出することが目的。
 * セッション再取得中の状態を表示してから、新しいラベル取得の拒否を再現し、
 * 待機中は進捗を示し、後の拒否でもう一度だけセッションを取得することを確かめる。
 */
it('shows progress while rechecking and rechecks a later unauthorized response', () => {
  const view = render(<Configuration search={search} />);
  mocks.useSession.mockReturnValue({
    ...mocks.useSession(),
    isRefetching: true,
  });
  view.rerender(<Configuration search={search} />);
  expect(screen.getByRole('progressbar')).toBeTruthy();
  expect(screen.queryByText('Navigate: /login')).toBeNull();

  mocks.useSession.mockReturnValue({
    ...mocks.useSession(),
    isRefetching: false,
  });
  mocks.useQuery.mockReturnValue({ ...mocks.useQuery(), dataUpdatedAt: 2 });
  view.rerender(<Configuration search={search} />);
  expect(mocks.refetchSession).toHaveBeenCalledTimes(2);
});

/**
 * ラベル取得の通信エラーを、以前の認証エラーと区別することが目的。
 * 前の未認証応答がキャッシュに残った状態で新しい通信エラーを用意し、
 * 通信エラーを表示し、セッションの再取得やログイン遷移が起きないことを確かめる。
 */
it('does not recheck the session for an ordinary API error', () => {
  mocks.useQuery.mockReturnValue({
    ...mocks.useQuery(),
    error: new Error('API unavailable'),
  });
  render(<Configuration search={search} />);
  expect(mocks.refetchSession).not.toHaveBeenCalled();
  expect(screen.queryByText('Navigate: /login')).toBeNull();
  expect(screen.getByText('API unavailable')).toBeTruthy();
});
