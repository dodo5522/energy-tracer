import { useState } from "react";
import { Button, Stack, Tooltip } from "@mui/material";
import { Error as IconError } from "@mui/icons-material";
import { useNavigate } from "@tanstack/react-router";
import { authClient } from "#/lib/auth/client";
import { Avatar } from "#/components/atoms";

interface HeaderUserState {
  isSigningOut?: boolean;
  error?: string;
}

const HeaderUser = () => {
  const [state, setState] = useState<HeaderUserState>({});
  const navigate = useNavigate();
  const session = authClient.useSession();
  const user = session.data?.user;
  const hasError = session.error || state.error;
  const buttonLabel = user
    ? hasError
      ? "Retry sign out"
      : "Sign out"
    : hasError
      ? "Retry sign in"
      : "Sign in";

  const handleSignInOut = async () => {
    try {
      setState({ isSigningOut: true });

      if (user) {
        const { data } = await authClient.signOut();
        if (!data?.success) {
          setState({ error: "ログアウト処理に失敗しました。" });
          return;
        }
      }
      await navigate({ to: "/login" });
    } catch (_) {
      setState({ error: "ログアウト処理に失敗しました。" });
    } finally {
      setState((prev) => ({ ...prev, isSigningOut: false }));
    }
  };

  return (
    <Stack
      direction="row"
      spacing={1}
      sx={{
        justifyContent: "space-between",
        alignItems: "center",
      }}
    >
      <Avatar
        isPending={session.isPending}
        image={user?.image}
        name={user?.name}
      />
      {session.isPending || (
        <Stack
          direction="row"
          spacing={1}
          sx={{
            alignItems: "center",
          }}
        >
          {hasError && (
            <Tooltip
              title={state.error ?? "セッション情報を取得できませんでした"}
              placement="top"
              arrow
            >
              <IconError color="error" />
            </Tooltip>
          )}
          <Button
            disabled={session.isPending || state.isSigningOut}
            variant="outlined"
            size="small"
            onClick={handleSignInOut}
            sx={{
              color: "common.white",
              borderColor: "grey.600",
              "&:hover": { borderColor: "grey.500", bgcolor: "grey.800" },
            }}
          >
            {buttonLabel}
          </Button>
        </Stack>
      )}
    </Stack>
  );
};

export default HeaderUser;
