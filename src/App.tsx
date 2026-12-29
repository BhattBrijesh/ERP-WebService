import "./App.css";
import AppRoutes from "./routes/AppRoutes";
import { ThemeProvider, CircularProgress, Box } from "@mui/material";
import { theme } from "./theme/theme";
import { ToastContainer } from "react-toastify";
import { useAuthBootstrap } from "./hooks/useAuthBootstrap";
import { useDisableCaret } from "./hooks/useDisableCaret";

function App() {
  const authReady = useAuthBootstrap();
  useDisableCaret();

  if (!authReady) {
    return (
      <ThemeProvider theme={theme}>
        <ToastContainer />
        <Box
          sx={{
            display: "flex",
            justifyContent: "center",
            alignItems: "center",
            height: "100vh",
          }}
        >
          <CircularProgress />
        </Box>
      </ThemeProvider>
    );
  }

  return (
    <ThemeProvider theme={theme}>
      <ToastContainer />
      <AppRoutes />
    </ThemeProvider>
  );
}

export default App;
