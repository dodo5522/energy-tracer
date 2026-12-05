import { env } from "#/env";

const DEFAULT_TIMEOUT_MS = 5_000;

/**
 * サーバー側から Energy Tracer の Rust API に GET リクエストを送り、JSON を取得する。
 *
 * 接続先は ENERGY_URL_BASE から取得する。再試行は行わず、失敗は呼び出し元へ伝える。
 * 戻り値の型 R は型アサーションによるものであり、レスポンス形式の実行時検証は呼び出し元で行う。
 * 通信には既定で5秒のタイムアウトを設定し、レスポンス本文の受信にも同じ制限を適用する。
 *
 * @param path 接続先のベース URL を基準に解決するパス（例: /generation/labels）。
 * @param timeout 通信のタイムアウト時間（ミリ秒）。既定値は5000。
 * @returns API から取得した JSON。
 * @throws 接続先が未設定、URL またはタイムアウト値が不正、タイムアウト、通信失敗、
 * HTTP エラー、または JSON の解析に失敗した場合。
 */
export const get = async <R>(
  path: string,
  timeout: number = DEFAULT_TIMEOUT_MS,
): Promise<R> => {
  const urlBase = env.ENERGY_URL_BASE;
  if (!urlBase) {
    throw new Error("ENERGY_URL_BASE is not set");
  }

  const url = new URL(path, urlBase);
  const res = await fetch(url.href, {
    method: "GET",
    signal: AbortSignal.timeout(timeout),
  });
  if (!res.ok) {
    throw new Error("Failed to fetch");
  }

  return (await res.json()) as R;
};
