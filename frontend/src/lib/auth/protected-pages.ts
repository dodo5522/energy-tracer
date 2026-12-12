import { redirect } from '@tanstack/react-router';
import { hasSession } from './functions';

export const protectedPaths = ['/', '/config'] as const;
export type ProtectedPath = (typeof protectedPaths)[number];

export const resolveProtectedPath = (path: unknown): ProtectedPath =>
  protectedPaths.find((allowed) => allowed === path) ?? '/';

/** ページに入る前に検証する。通信や認証基盤の例外はルートのエラー画面に伝える。 */
export const requireProtectedSession = async (path: ProtectedPath) => {
  if (!(await hasSession())) {
    throw redirect({ to: '/login', search: { redirect: path }, replace: true });
  }
};
