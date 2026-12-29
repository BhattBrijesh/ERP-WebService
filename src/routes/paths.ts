export const ROUTES = {
  LOGIN: '/login',
  FORGOT_PASSWORD: '/forgot-password',
  EMAIL_VERIFICATION: '/email-verification',
  RESET_PASSWORD: '/reset-password',
  PASSWORD_UPDATION: '/password-updation',
  DASHBOARD: '/dashboard',
  APPROVALS: '/approvals',
  AUDIT_LOGS: '/audit-logs',
  PLATFORM_CONFIG: '/platform-config',
  REFUNDS: '/refunds',
  SYSTEM_SETTINGS: '/system-settings',
  ALERTS: '/alerts',
  TRANSACTIONS: '/transactions',
  USERS: '/users',
  INSTITUTIONS: '/institutions',
  INSTITUTION_PROFILE: '/institution-profile',
  CREATE_INSTITUTION: '/institutions/create',
  INSTITUTION_DETAILS: '/institutions/:id',
  EDIT_INSTITUTION: '/institutions/:id/edit',
  STUDENTS: '/students',
  INSTITUTION_DISABLED: "/institution-disabled",
  REPORT_AREAS:"/report-areas",
  REPORTS_DETAILS:"/reports-details/:id",
  REPORT_MASTERS:"/report-master/:id"
} as const;

export const PUBLIC_ROUTES: string[] = [
  ROUTES.LOGIN,
  ROUTES.FORGOT_PASSWORD,
  ROUTES.EMAIL_VERIFICATION,
  ROUTES.RESET_PASSWORD,
  ROUTES.PASSWORD_UPDATION,
];

export function isPublicRoute(pathname: string): boolean {
  return PUBLIC_ROUTES.some(
    (route) => pathname === route || pathname.startsWith(route + '/'),
  );
}