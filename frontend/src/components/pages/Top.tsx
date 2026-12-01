import {Box} from '@mui/material';
import {Navigate} from '@tanstack/react-router';
import {Loading} from '#/components/atoms';
import {CardSessionError, CardSignedIn} from '#/components/molecules';
import {authClient} from '#/lib/auth/client';
import type {LoginSearch} from '#/types';

interface TopProps {
  search: LoginSearch;
}

const Top = ({search}: TopProps) => {
  const session = authClient.useSession();
  const user = session.data?.user;

  if (session.isPending) {
    return <Loading/>;
  } else if (!session.error) {
    if (!user) {
      return <Navigate to="/login" search={search} replace/>;
    }
  }

  return (
    <Box sx={{ display: 'flex', justifyContent: 'center', px: 2, py: 10 }}>
      {session.error ?
        <CardSessionError
          hasSessionError={!!session.error}
          isRefetching={session.isRefetching}
          onClickRefetch={session.refetch}
        /> : (
          user ?
          <CardSignedIn
            user={user}
            />
          : null
        )}
    </Box>
  );
};

export default Top;
