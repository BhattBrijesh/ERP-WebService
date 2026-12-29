import { Navigate, Outlet } from "react-router-dom";
import { useSelector } from "react-redux";
import type { RootState } from "../store/store";
import { ROUTES } from "./paths";

interface RoleRouteProps {
  allowedRoles: string[];
}

function RoleRoute({ allowedRoles }: RoleRouteProps) {
  const role = useSelector((state: RootState) => state.auth.role);

  const isAllowed = !!role && allowedRoles.includes(role);

  if (!isAllowed) {
    return <Navigate to={ROUTES.DASHBOARD} replace />;
  }
  return <Outlet />;
}

export default RoleRoute;
