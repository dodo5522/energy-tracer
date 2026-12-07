import { createServerFn } from "@tanstack/react-start";
import { authMiddleware } from "#/lib/auth/middlewares";
import { get } from "./api-client.server";
import { type Labels, labelsSchema } from "./types";

/**
 * 認証済みのリクエストに対し、Rust API から登録済みの発電ラベル一覧を取得する。
 *
 * authMiddleware でセッションを検証した後、サーバー側から Rust API を呼び出す。
 * 取得した JSON を labelsSchema で検証し、ラベル一覧として返す。
 * 現在はユーザーによる絞り込みを行わず、全ラベルを取得する。
 *
 * @returns 登録済みの発電ラベル一覧。
 * @throws 未ログインまたはセッション失効時、接続設定の不備、タイムアウト、通信・HTTP エラー、
 * JSON の解析失敗、またはレスポンスがラベル一覧のスキーマに一致しない場合。
 */
export const getLabels = createServerFn({ method: "GET" })
  .middleware([authMiddleware])
  .handler(async ({ context }) => {
    const { error, session } = context;
    console.debug(`${session?.user.email}'s session ${error}.`);

    return {
      labels: labelsSchema.parse(await get<Labels>("/generation/labels")),
      errorCode: error,
    };
  });
