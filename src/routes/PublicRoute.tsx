import { Navigate, Outlet } from "react-router-dom";
import { useSelector } from "react-redux";
import { ROUTES } from "./paths";
import type { RootState } from "../store/store";

function PublicRoute() {
  const isAuthenticated = useSelector(
    (state: RootState) => state.auth.isAuthenticated,
  );
  const isLoginPending = useSelector(
    (state: RootState) => state.auth.isLoginPending,
  );

  if (isAuthenticated && !isLoginPending) {
    return <Navigate to={ROUTES.DASHBOARD} replace />;
  }

  return <Outlet />;
}

export default PublicRoute;
