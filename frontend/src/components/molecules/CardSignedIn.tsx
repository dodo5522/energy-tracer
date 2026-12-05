import {
  Avatar,
  Box,
  Card,
  CardContent,
  Stack,
  Typography,
} from "@mui/material";

interface CardSignedInProps {
  user: {
    name: string;
    email: string;
    image?: string | null;
  };
}

const CardSignedIn = (props: CardSignedInProps) => {
  return (
    <Card sx={{ width: "100%", maxWidth: 420 }}>
      <CardContent>
        <Stack spacing={3}>
          <Box>
            <Typography variant="h6" fontWeight={600}>
              Welcome back
            </Typography>
            <Typography variant="body2" color="text.secondary">
              You're signed in as {props.user.email}
            </Typography>
          </Box>

          <Stack direction="row" spacing={1.5} alignItems="center">
            {props.user.image ? (
              <Avatar
                src={props.user.image}
                alt={props.user.name || "User"}
                sx={{ width: 40, height: 40 }}
              />
            ) : (
              <Avatar sx={{ width: 40, height: 40 }}>
                {(props.user.name?.charAt(0) || "U").toUpperCase()}
              </Avatar>
            )}
            <Box sx={{ minWidth: 0 }}>
              <Typography variant="body2" fontWeight={600} noWrap>
                {props.user.name}
              </Typography>
              <Typography variant="caption" color="text.secondary" noWrap>
                {props.user.email}
              </Typography>
            </Box>
          </Stack>
        </Stack>
      </CardContent>
    </Card>
  );
};

export default CardSignedIn;
