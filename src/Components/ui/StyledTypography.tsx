import MuiTypography from "@mui/material/Typography";
import type { TypographyProps as MuiTypographyProps } from "@mui/material/Typography";
import type { ReactNode, MouseEvent } from "react";

interface CustomTypographyProps {
  title: string;
  color?: string;
  variant?: MuiTypographyProps["variant"];
  fontWeight?: number | string;
  onClick?: (e: MouseEvent<HTMLElement>) => void;
  className?: string;
  align?: MuiTypographyProps["align"];
  underline?: boolean;
  fontSize?:string
}

function StyledTypography({
  title,
  color = "text.primary",
  variant = "body1",
  fontWeight = 400,
  onClick,
  className,
  align = "inherit",
  underline = false,
  fontSize
}: CustomTypographyProps) {
  return (
    <MuiTypography
      variant={variant}
      align={align}
      onClick={onClick}
      className={className}
      sx={{
        fontSize,
        color,
        fontWeight,
        fontFamily: 'Roboto',
        cursor: onClick ? "pointer" : "inherit",
        textDecoration: underline ? "underline" : "none",
        "&:hover": onClick ? { textDecoration: "underline" } : undefined,
        margin: 2,
      }}
    >
      {title}
    </MuiTypography>
  );
}

export default StyledTypography;
