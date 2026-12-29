import grid from '../assets/Icons-Left-Navigation/Dashboard.svg';
import gridActive from '../assets/Icons-Left-Navigation/Dashboard-1.svg';
import institution from '../assets/Icons-Left-Navigation/Institutions.svg';
import institutionActive from '../assets/Icons-Left-Navigation/Institutions-1.svg';
import users from '../assets/Icons-Left-Navigation/Users.svg';
import usersActive from '../assets/Icons-Left-Navigation/Users-1.svg';
import transaction from '../assets/Icons-Left-Navigation/Transactions.svg';
import transactionActive from '../assets/Icons-Left-Navigation/Transactions-1.svg';
import Refund from '../assets/Icons-Left-Navigation/Refunds.svg';
import RefundActive from '../assets/Icons-Left-Navigation/Refunds-1.svg';
import approvals from '../assets/Icons-Left-Navigation/Approvals.svg';
import approvalsActive from '../assets/Icons-Left-Navigation/Approvals-1.svg';
import audit from '../assets/Icons-Left-Navigation/Audit-Logs.svg';
import auditActive from '../assets/Icons-Left-Navigation/Audit-Logs-1.svg';
import setting from '../assets/Icons-Left-Navigation/System-Settings.svg';
import settingActive from '../assets/Icons-Left-Navigation/System-Settings-1.svg';
import alert from '../assets/Icons-Left-Navigation/Alerts.svg';
import alertActive from '../assets/Icons-Left-Navigation/Alerts-1.svg';
import config from '../assets/Icons-Left-Navigation/Platform-config.svg';
import configActive from '../assets/Icons-Left-Navigation/Platform-config-1.svg';
import { ROUTES } from '../routes/paths';
import { ROLES } from '../Constant/role';
import Report from '../assets/Icons-Left-Navigation/Report.svg'



const allRole = [ROLES.SUPERADMIN, ROLES.ADMIN]

export const navLinks = [
  { label: 'Dashboard', to: ROUTES.DASHBOARD, image: grid, activeImage: gridActive, roles: allRole },

  // ---- ROLES.SUPERADMIN ----
  {
    label: 'Institutions',
    to: ROUTES.INSTITUTIONS,
    image: institution,
    activeImage: institutionActive,
    roles: [ROLES.SUPERADMIN],
  },
  { label: 'Users', to: ROUTES.USERS, image: users, activeImage: usersActive, roles: [ROLES.SUPERADMIN] },

  // ---- ROLES.ADMIN ----
  {
    label: 'Institution Profile',
    to: ROUTES.INSTITUTION_PROFILE,
    activeImage: institutionActive,
    image: institution,
    roles: [ROLES.ADMIN],
  },
  { label: 'Students', to: ROUTES.STUDENTS, image: users, activeImage: usersActive, roles: [ROLES.ADMIN] },

  // ---- all ----
  { label: 'Transactions', to: ROUTES.TRANSACTIONS, image: transaction, activeImage: transactionActive, roles: allRole },
  { label: 'Refunds', to: ROUTES.REFUNDS, image: Refund, activeImage: RefundActive, roles: allRole },
  { label: 'Approvals', to: ROUTES.APPROVALS, image: approvals, activeImage: approvalsActive, roles: allRole },
  { label: 'Reports', to: ROUTES.REPORT_AREAS, image: audit, activeImage: auditActive, roles: allRole },
  { label: 'Audit Logs', to: ROUTES.AUDIT_LOGS, image: audit, activeImage: auditActive, roles: allRole },
  { label: 'System Settings', to: ROUTES.SYSTEM_SETTINGS, image: setting, activeImage: settingActive, roles: allRole },
  { label: 'Alerts', to: ROUTES.ALERTS, image: alert, activeImage: alertActive, roles: allRole },
  { label: 'Platform Config', to: ROUTES.PLATFORM_CONFIG, activeImage: configActive, image: config, roles: allRole },
];