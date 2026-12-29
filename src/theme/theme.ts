import { createTheme } from "@mui/material/styles";

export const theme = createTheme({
    palette: {
        primary: {
            main: "#FEA501",
            dark: "#D97706",
        },
        text: {
            primary: "#1A1A2E",
            secondary: "#6B7280",
        },
        error: {
            main: "#DC2626",
        },
        success: {
            main: "#16A34A",
        },
        background: {
            default: "#FFFFFF",
            paper: "#F9FAFB",
        }

    },
    shape: {
        borderRadius: 8,
    },
    typography: {
        fontFamily: '"Roboto", sans-serif',
    },

});