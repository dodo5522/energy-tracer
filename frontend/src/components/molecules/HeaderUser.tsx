import IconError from '@mui/icons-material/Error';
import { Button, IconButton, Stack, Tooltip } from '@mui/material';
import { useNavigate, useRouterState } from '@tanstack/react-router';
import { useState } from 'react';
import { Avatar } from '#/components/atoms';
import { authClient } from '#/lib/auth/client';
import { resolveProtectedPath } from '#/lib/auth/protected-pages';

interface HeaderUserState {
  isSigningOut?: boolean;
  error?: string;
}

interface HeaderUserProps {
  onSignedOut: () => void;
}

const HeaderUser = ({ onSignedOut }: HeaderUserProps) => {
  const [state, setState] = useState<HeaderUserState>({});
  const navigate = useNavigate();
  const pathname = useRouterState({
    select: (state) => state.location.pathname,
  });
  const session = authClient.useSession();
  const user = session.data?.user;
  const hasError = session.error || state.error;
  const buttonLabel = user
    ? state.error
      ? 'Retry sign out'
      : 'Sign out'
    : 'Sign in';

  const handleSignInOut = async () => {
    try {
      setState({ isSigningOut: true });

      if (user) {
        const { data } = await authClient.signOut();
        if (!data?.success) {
          setState({ error: 'ログアウト処理に失敗しました。' });
          return;
        }
        onSignedOut();
      }
      await navigate({
        to: '/login',
        search: { redirect: resolveProtectedPath(pathname) },
        replace: true,
      });
    } catch {
      setState({ error: '予期しないエラーが発生しました。' });
    } finally {
      setState((prev) => ({ ...prev, isSigningOut: false }));
    }
  };

  return (
    <Stack
      direction="row"
      spacing={1}
      sx={{
        justifyContent: 'space-between',
        alignItems: 'center',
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
            alignItems: 'center',
          }}
        >
          {hasError && (
            <Tooltip
              title={state.error ?? 'セッション情報を取得できませんでした'}
              placement="top"
              arrow
              describeChild
            >
              <IconButton size="small" aria-label="エラー詳細">
                <IconError color="error" />
              </IconButton>
            </Tooltip>
          )}
          <Button
            disabled={session.isPending || state.isSigningOut}
            variant="outlined"
            size="small"
            onClick={handleSignInOut}
            sx={{
              color: 'common.white',
              borderColor: 'grey.600',
              '&:hover': { borderColor: 'grey.500', bgcolor: 'grey.800' },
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
