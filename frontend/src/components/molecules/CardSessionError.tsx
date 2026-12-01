import { Box, Button, Card, CardContent, Stack, Typography } from '@mui/material';
import { AlertSession } from '#/components/atoms';

interface CardSessionErrorProps {
  hasSessionError: boolean;
  isRefetching: boolean;
  onClickRefetch: () => Promise<void>;
}

const CardSessionError = (props: CardSessionErrorProps) => {
  return <>
    <Card sx={{width: '100%', maxWidth: 420}}>
      <CardContent>
        <Stack spacing={3}>
          <Box>
            <Typography variant="h6" fontWeight={600}>
              Session error
            </Typography>
          </Box>
          <AlertSession hasSessionError={props.hasSessionError} />
          <Button
            variant="outlined"
            color="error"
            disabled={props.isRefetching}
            onClick={props.onClickRefetch}
          >
            Refresh session
          </Button>
        </Stack>
      </CardContent>
    </Card>
  </>;
};

export default CardSessionError;
