import { createServerFn } from "@tanstack/react-start";
import { authMiddleware } from "#/lib/auth/middlewares";
import { get } from "./api-client.server";
import { type Labels, labelsSchema } from "./types";

/**
 * 認証済みのリクエストに対し、Rust API から登録済みの発電ラベル一覧を取得する。
 *
 * authMiddleware の検証結果を確認し、認証済みの場合だけサーバー側から Rust API を呼び出す。
 * 取得した JSON を labelsSchema で検証し、ラベル一覧として返す。
 * 現在はユーザーによる絞り込みを行わず、全ラベルを取得する。
 *
 * @returns 認証済みの場合は検証済みの labels と error: null。
 * 未ログインまたはセッション失効時は API を呼び出さず、labels: [] と error: "UNAUTHORIZED"。
 * @throws セッション取得処理の失敗、接続設定の不備、タイムアウト、通信・HTTP エラー、
 * JSON の解析失敗、またはレスポンスがラベル一覧のスキーマに一致しない場合。
 */
export const getLabels = createServerFn({ method: "GET" })
  .middleware([authMiddleware])
  .handler(async ({ context }) => {
    const { error, session } = context;
    console.debug(`${session?.user.email}'s session ${error}.`);

    const labels =
      !error && session ? await get<Labels>("/generation/labels") : [];

    return {
      labels: labelsSchema.parse(labels),
      error,
    };
  });
