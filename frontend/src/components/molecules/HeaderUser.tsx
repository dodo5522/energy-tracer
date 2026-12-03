import { Button, Stack } from '@mui/material';
import { useNavigate } from '@tanstack/react-router';
import { authClient } from '#/lib/auth/client';
import { Avatar } from '#/components/atoms';

const BetterAuthHeader = () => {
  const navigate = useNavigate();
  const session = authClient.useSession();
  const user = session.data?.user;

  return (
    <Stack direction="row" spacing={1} alignItems="center">
      <Avatar
        isPending={session.isPending}
        image={user?.image}
        name={user?.name}
      />
      <Button
        disabled={session.isPending}
        variant="outlined"
        size="small"
        onClick={() => {
          void authClient.signOut().then(() => {
            void navigate({ to: '/login' });
          });
        }}
        sx={{
          minHeight: 36,
          color: 'common.white',
          borderColor: 'grey.600',
          '&:hover': { borderColor: 'grey.500', bgcolor: 'grey.800' },
        }}
      >
        Sign out
      </Button>
    </Stack>
  );
};

export default BetterAuthHeader;
