import { Avatar as MuiAvatar, Skeleton, Typography } from '@mui/material';

interface AvatarProps {
  isPending?: boolean | null;
  image?: string | null;
  name?: string | null;
  sx?: {
    width?: number;
    height?: number;
  }
}

const Avatar = ({ isPending = true, sx = { width: 32, height: 32 }, ...props }: AvatarProps) => {
  return (
    isPending ? (
      <Skeleton
        variant="circular"
        width={sx.width}
        height={sx.height}
        sx={{bgcolor: 'grey.700'}}
      />
    ) :
    props.image ? (
      <MuiAvatar
        src={props.image}
        alt={props.name || 'User'}
        sx={sx}
      />
    ) :
    props.name ? (
      <MuiAvatar sx={sx}>
        <Typography variant="caption" fontWeight={600}>
          {props.name.charAt(0).toUpperCase()}
        </Typography>
      </MuiAvatar>
    ) : (
      <MuiAvatar sx={sx} />
    )
  );
};

export default Avatar;
