import { Box } from '@mui/material';
import { Navigate } from '@tanstack/react-router';
import { useEffect, useState } from 'react';
import { Loading } from '#/components/atoms';
import { CardSignIn, CardSignUp } from '#/components/molecules';
import { authClient } from '#/lib/auth/client';

interface LogInProps {
  redirectTo: string;
}

const LogIn = ({ redirectTo }: LogInProps) => {
  const session = authClient.useSession();
  const user = session.data?.user;
  const [isSignUp, setIsSignUp] = useState(false);

  const { refetch } = session;
  const [isCheckingSession, setIsCheckingSession] = useState(true);

  useEffect(() => {
    // ルートガードのリダイレクト直後にも、ブラウザには以前のユーザー情報が残りうる。
    void refetch().finally(() => setIsCheckingSession(false));
  }, [refetch]);

  if (isCheckingSession || session.isPending) {
    return <Loading />;
  } else if (user && !session.error && !session.isRefetching) {
    return <Navigate to={redirectTo} replace />;
  }

  return (
    <Box sx={{ display: 'flex', justifyContent: 'center', py: 10, px: 2 }}>
      {isSignUp ? (
        <CardSignUp
          onClickIntoSignIn={() => setIsSignUp(false)}
          onRetrySession={() => session.refetch()}
          hasSessionError={!!session.error}
        />
      ) : (
        <CardSignIn
          onClickIntoSignUp={() => setIsSignUp(true)}
          onRetrySession={() => session.refetch()}
          hasSessionError={!!session.error}
        />
      )}
    </Box>
  );
};

export default LogIn;
