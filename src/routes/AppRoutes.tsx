import { Suspense, lazy } from "react";
import { Routes, Route, Navigate } from "react-router-dom";
import { ROUTES } from "./paths";
import { preloadMap } from "./preload";

// Layouts
import AuthLayout from "../layouts/AuthLayout/AuthLayout";
import MainLayout from "../layouts/MainLayout/MainLayout";
import ProtectedRoute from "./ProtectedRoute";
import PublicRoute from "./PublicRoute";
import PageLoader from "../Components/PageLoader/PageLoader";

// Auth pages — reuse preloadMap functions so hover-preload loads the same chunk
const Login = lazy(preloadMap["/login"]);
const ForgottenPassword = lazy(preloadMap["/forgot-password"]);
const ResetPassword = lazy(preloadMap["/reset-password"]);
const EmailVerification = lazy(preloadMap["/email-verification"]);
const PasswordUpdation = lazy(preloadMap["/password-updation"]);

// App pages
const Dashboard = lazy(preloadMap["/dashboard"]);
const Alerts = lazy(preloadMap["/alerts"]);
const Approvals = lazy(preloadMap["/approvals"]);
const AuditLogs = lazy(preloadMap["/audit-logs"]);
const PlatformConfig = lazy(preloadMap["/platform-config"]);
const Refunds = lazy(preloadMap["/refunds"]);
const SystemSetting = lazy(preloadMap["/system-settings"]);
const Transactions = lazy(preloadMap["/transactions"]);
const Users = lazy(preloadMap["/users"]);
const Students = lazy(preloadMap["/students"]);
const Institutions = lazy(preloadMap["/institutions"]);
const InstitutionProfile = lazy(preloadMap["/institution-profile"]);
const InstitutionDisabled = lazy(preloadMap["/InstitutionDisabled"]);
const Report = lazy(preloadMap["/report-areas"])
const ReportsDetails = lazy(preloadMap["/reports-details"])
const ReportMasters = lazy(preloadMap["/report-master"])

// const InstitutionDisabled = lazy(
//   () => import("../pages/App/InstitutionDisabled/InstitutionDisabled"),
// );

// Nested pages (unchanged)
const CreateInstitution = lazy(
  () => import("@/pages/App/Institutions/Components/CreateInstitution"),
);
const InstitutionDetails = lazy(
  () => import("@/pages/App/Institutions/Components/InstitutionDetails"),
);

const NotFound = lazy(() => import("../pages/NotFound/NotFound"));

function AppRoutes() {
  return (
    <Suspense fallback={<PageLoader />}>
      <Routes>
        {/* Root redirect */}
        <Route path="/" element={<Navigate to={ROUTES.LOGIN} replace />} />

        {/* AUTH ROUTES — authed users get bounced to /dashboard */}
        <Route element={<PublicRoute />}>
          <Route element={<AuthLayout />}>
            <Route path={ROUTES.LOGIN} element={<Login />} />
            <Route
              path={ROUTES.FORGOT_PASSWORD}
              element={<ForgottenPassword />}
            />
            <Route
              path={ROUTES.EMAIL_VERIFICATION}
              element={<EmailVerification />}
            />
            <Route path={ROUTES.RESET_PASSWORD} element={<ResetPassword />} />
            <Route
              path={ROUTES.PASSWORD_UPDATION}
              element={<PasswordUpdation />}
            />
          </Route>
        </Route>

        {/* MAIN APPLICATION ROUTES — protected */}
        <Route element={<ProtectedRoute />}>
          <Route element={<MainLayout />}>
            <Route path={ROUTES.DASHBOARD} element={<Dashboard />} />
            <Route path={ROUTES.APPROVALS} element={<Approvals />} />
            <Route path={ROUTES.AUDIT_LOGS} element={<AuditLogs />} />
            <Route path={ROUTES.PLATFORM_CONFIG} element={<PlatformConfig />} />
            <Route path={ROUTES.REFUNDS} element={<Refunds />} />
            <Route path={ROUTES.SYSTEM_SETTINGS} element={<SystemSetting />} />
            <Route path={ROUTES.ALERTS} element={<Alerts />} />
            <Route path={ROUTES.TRANSACTIONS} element={<Transactions />} />
            <Route path={ROUTES.USERS} element={<Users />} />
            <Route path={ROUTES.STUDENTS} element={<Students />} />
            <Route path={ROUTES.INSTITUTIONS} element={<Institutions />} />
            <Route
              path={ROUTES.CREATE_INSTITUTION}
              element={<CreateInstitution />}
            />
            <Route
              path={ROUTES.REPORT_AREAS}
              element={<Report />}
            />
            <Route
              path={ROUTES.REPORTS_DETAILS}
              element={<ReportsDetails />}
            />
            <Route path={ROUTES.REPORT_MASTERS} element={<ReportMasters/>} />

            <Route
              path={ROUTES.INSTITUTION_DETAILS}
              element={<InstitutionDetails />}
            />
            <Route
              path={ROUTES.EDIT_INSTITUTION}
              element={<CreateInstitution />}
            />
            <Route
              path={ROUTES.INSTITUTION_PROFILE}
              element={<InstitutionProfile />}
            />
          </Route>
        </Route>

        {/* INSTITUTION DISABLED — public, no auth, no layout */}
        <Route
          path={ROUTES.INSTITUTION_DISABLED}
          element={<InstitutionDisabled />}
        />

        {/* 404 */}
        <Route path="*" element={<NotFound />} />
      </Routes>
    </Suspense>
  );
}

export default AppRoutes;
