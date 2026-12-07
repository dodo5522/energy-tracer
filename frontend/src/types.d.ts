type errorCode = null | "UNAUTHORIZED" | "UNKNOWN";

type LoginSearch = {
  redirect?: string;
};

export type { errorCode, LoginSearch };
