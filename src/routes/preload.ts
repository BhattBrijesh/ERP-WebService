// Central registry so we can trigger lazy imports early (on hover/idle)
export const preloadMap = {
    // Auth
    "/login": () => import("../pages/Auth/Login/Login"),
    "/forgot-password": () =>
        import("../pages/Auth/ForgottenPassword/ForgottenPassword"),
    "/reset-password": () =>
        import("../pages/Auth/ResetPassword/ResetPassword"),
    "/email-verification": () =>
        import("../pages/Auth/EmailVerification/EmailVerification"),
    "/password-updation": () =>
        import("../pages/Auth/PasswordUpdation/PasswordUpdation"),

    // App
    "/dashboard": () => import("../pages/App/DashBoard/DashBoard"),
    "/alerts": () => import("../pages/App/Alerts/Alerts"),
    "/approvals": () => import("../pages/App/Approvals/Approvals"),
    "/audit-logs": () => import("../pages/App/AuditLogs/AuditLogs"),
    "/platform-config": () =>
        import("../pages/App/PlatformConfig/PlatformConfig"),
    "/refunds": () => import("../pages/App/Refunds/Refunds"),
    "/system-settings": () => import("../pages/App/SystemSetting/SystemSetting"),
    "/transactions": () => import("../pages/App/Transactions/Transactions"),
    "/users": () => import("../pages/App/Users/Users"),
    "/students": () => import("../pages/App/Student/Student"),
    "/institutions": () => import("../pages/App/Institutions/Institutions"),
    "/institution-profile": () =>
        import("../pages/App/InstitutionProfile/InstitutionProfile"),
    "/InstitutionDisabled":()=> import("../pages/App/InstitutionDisabled/InstitutionDisabled"),
    "/report-areas":()=>import("../pages/App/Reports/Report"),
    "/reports-details":()=>import("@/pages/App/Reports/Components/ReportDetails"),
    "/report-master":()=>import("@/pages/App/Reports/Components/ReportMaster")

} as const;

export function preloadRoute(path: string) {
    preloadMap[path as keyof typeof preloadMap]?.();
}