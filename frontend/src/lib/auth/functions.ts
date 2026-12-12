import { createServerFn } from '@tanstack/react-start';
import { getRequestHeaders } from '@tanstack/react-start/server';
import { auth } from './operation.server';

/**
 * リクエストの Cookie から、ページに入るための有効なセッションがあるか確認する。
 * ブラウザには判定結果のみを返し、通信・DB 障害は呼び出し元へ伝える。
 */
export const hasSession = createServerFn({ method: 'GET' }).handler(
  async () => {
    const session = await auth.api.getSession({ headers: getRequestHeaders() });
    return !!session?.user;
  },
);
