import type { ElementType } from 'react';
import Button from '@mui/material/Button';
import type { ButtonProps } from '@mui/material/Button';
import CircularProgress from '@mui/material/CircularProgress';

interface StyledButtonProps {
  title: string;
  onClick?: () => void;
  variant?: ButtonProps['variant'];
  className?: string;
  type?: 'button' | 'submit' | 'reset';
  disabled?: boolean;
  loading?: boolean;
  fullWidth?: boolean;
  color?: string;
  backgroundColor?: string;
}

export function StyledButton({
  title,
  onClick,
  variant = 'contained',
  className,
  type = 'button',
  disabled = false,
  loading = false,
  fullWidth = true,
  color = '#FFFFFF',
  backgroundColor = 'primary.main',
}: StyledButtonProps) {
  return (
    <Button
      variant={variant}
      onClick={onClick}
      className={className}
      type={type}
      disabled={disabled || loading}
      fullWidth={fullWidth}
      sx={{
        backgroundColor,
        color,
        fontWeight: 700,
        textTransform: 'none',
        borderRadius: '8px',
        padding: '10px 0',
        boxShadow: 'none',

        // ...(disabled && { marginTop: "20px" }),
      }}
    >
      {title}
      {loading && (
        <CircularProgress size={20} sx={{ color: '#FFFFFF', ml: 1 }} />
      )}
    </Button>
  );
}

interface StyledMUButtonProps extends Omit<ButtonProps, 'color'> {
  title: string;
  icon?: string | ElementType;
  bgColor?: string;
  textColor?: string;
  hoverColor?: string;
  border?: string;
}

export const StyledMUButton = ({
  title,
  icon,
  bgColor = '#DBEAFE',
  textColor = '#334155',
  hoverColor,
  variant = 'contained',
  border = 'none',
  sx,
  ...props
}: StyledMUButtonProps) => {
  const renderIcon = () => {
    if (!icon) return undefined;
    if (typeof icon === 'string') {
      return <img src={icon} alt="" style={{ width: 18, height: 18 }} />;
    }
    const Icon = icon;
    return <Icon sx={{ fontSize: 18 }} />;
  };

  return (
    <Button
      {...props}
      variant={variant}
      startIcon={renderIcon()}
      disableElevation
      sx={{
        backgroundColor: bgColor,
        color: textColor,
        textTransform: 'none',
        borderRadius: '8px',
        padding: '8px 14px',
        boxShadow: 'none',
        border,
        '&:hover': {
          backgroundColor: hoverColor || bgColor,
          boxShadow: 'none',
        },
        ...sx,
      }}
    >
      {title}
    </Button>
  );
};
