import {
  Box,
  Button,
  Card,
  CardContent,
  Stack,
  Typography,
} from "@mui/material";
import { AlertError } from "#/components/atoms";

interface CardErrorProps {
  title: string;
  labelButton: string;
  isRefetching: boolean;
  onClickRefetch: () => Promise<void>;
  propsAlert: {
    hasSessionError?: boolean;
    anotherError?: string;
  };
}

const CardError = ({ propsAlert, ...props }: CardErrorProps) => {
  return (
    <>
      <Card sx={{ width: "100%", maxWidth: 420 }}>
        <CardContent>
          <Stack spacing={3}>
            <Box>
              <Typography variant="h6" fontWeight={600}>
                {props.title}
              </Typography>
            </Box>
            <AlertError
              hasSessionError={propsAlert.hasSessionError}
              anotherError={propsAlert.anotherError}
            />
            <Button
              variant="outlined"
              color="error"
              disabled={props.isRefetching}
              onClick={props.onClickRefetch}
            >
              {props.labelButton}
            </Button>
          </Stack>
        </CardContent>
      </Card>
    </>
  );
};

export default CardError;
