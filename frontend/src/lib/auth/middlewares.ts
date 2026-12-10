import { createMiddleware } from "@tanstack/react-start";
import { getRequestHeaders } from "@tanstack/react-start/server";
import type { errorCode } from "#/types";
import { auth } from "./operation.server";

/**
 * サーバー関数にセッションの検証結果を渡す認証 middleware。
 *
 * リクエストの Cookie をサーバー側で検証し、取得したセッションを context.session に渡す。
 * context.error は、有効なユーザーがある場合は null、未ログインまたはセッション失効時は "UNAUTHORIZED"。
 * 未認証でも後続の処理を実行するため、呼び出し先で検証結果を確認し、保護対象の処理を止める必要がある。
 * 対象データへのアクセス権限は、後続の処理で別途確認する。
 *
 * @throws セッション取得処理が失敗した場合。
 */
export const authMiddleware = createMiddleware({ type: "function" }).server(
  async ({ next }) => {
    const session = await auth.api.getSession({
      headers: getRequestHeaders(),
    });
    const error: errorCode = session?.user ? null : "UNAUTHORIZED";
    return next({
      context: { session, error },
    });
  },
);
