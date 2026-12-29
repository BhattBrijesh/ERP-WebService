import { Box, IconButton } from "@mui/material";

interface IconActionProps {
  icon: string;
  alt: string;
  onClick?: () => void;
  size?: number;
}

const IconAction = ({ icon, alt, onClick, size = 32 }: IconActionProps) => (
  <IconButton
    onClick={onClick}
    aria-label={alt}
    sx={{ p: 0, borderRadius: 1.5 }}
  >
    <Box
      component="img"
      src={icon}
      alt={alt}
      sx={{ width: size, height: size, display: "block" }}
    />
  </IconButton>
);

export default IconAction;
