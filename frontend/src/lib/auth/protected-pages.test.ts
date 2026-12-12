import { isRedirect } from '@tanstack/react-router';
import { beforeEach, expect, it, vi } from 'vitest';
import { hasSession } from './functions';
import {
  requireProtectedSession,
  resolveProtectedPath,
} from './protected-pages';

vi.mock('./functions', () => ({ hasSession: vi.fn() }));

beforeEach(() => vi.resetAllMocks());

/**
 * 保護ページの入場判定を確かめることが目的。
 * 両ページでセッションの有無を切り替え、有効なら入場でき、
 * 未認証なら元のパスを復帰先に指定してログイン画面へ移ることを確かめる。
 */
it('protects both pages and preserves the requested path', async () => {
  for (const path of ['/', '/config'] as const) {
    vi.mocked(hasSession).mockResolvedValueOnce(true);
    await expect(requireProtectedSession(path)).resolves.toBeUndefined();

    vi.mocked(hasSession).mockResolvedValueOnce(false);
    const result = await requireProtectedSession(path).catch((error) => error);
    expect(isRedirect(result)).toBe(true);
    expect(result.options).toMatchObject({
      to: '/login',
      search: { redirect: path },
      replace: true,
    });
  }
});

/**
 * 認証基盤の障害を未ログインと区別することが目的。
 * セッション確認に失敗するよう設定し、ルートのエラー処理に
 * 元の例外が渡ることを確かめる。
 */
it('propagates a session lookup failure', async () => {
  const error = new Error('Session lookup failed');
  vi.mocked(hasSession).mockRejectedValueOnce(error);
  await expect(requireProtectedSession('/config')).rejects.toBe(error);
});

/**
 * 復帰先を保護ページだけに限定することが目的。
 * 両保護ページ、ログイン自身、外部 URL や細工したパス、値なしを入力し、
 * 許可されたパスはそのまま、それ以外はトップに解決されることを確かめる。
 */
it('allows only the protected paths as return destinations', () => {
  expect(resolveProtectedPath('/')).toBe('/');
  expect(resolveProtectedPath('/config')).toBe('/config');
  for (const path of [
    '/login',
    '//example.com',
    'https://example.com',
    '/\\example.com',
    '/config?other=1',
    undefined,
  ]) {
    expect(resolveProtectedPath(path)).toBe('/');
  }
});
