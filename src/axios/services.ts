// const HOST = import.meta.env.DEV
//   ? ""
//   : ((import.meta.env.VITE_API_HOST as string) ?? "");
const HOST = (import.meta.env.VITE_API_HOST as string) ?? '';

export const SERVICE_URL = {
  auth: `${HOST}/zynauth/api/v1`,
  master: `${HOST}/zynmaster/api/v1`,
  campus: `${HOST}/zyncampus/api/v1`,
  payment: `${HOST}/zynpayments/api/v1`,
  report: `${HOST}/zynreport/api`
} as const;
