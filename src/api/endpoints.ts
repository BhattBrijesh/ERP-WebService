export const ENDPOINTS = {
  master: {
    boards: '/program/boards',
    institutionTypes: '/program/institutionTypes',
    roles: '/program/roles',
    designation: '/program/designation',
    banks: '/program/banks',
    bankAccountTypes: '/program/bank-accounts',
    feeCategories: '/program/fee-categories',
    gracePeriods: '/program/grace-periods',
    paymentPlans: '/program/payment-plan',
    streams: '/program/streams',
    branch: '/program/branch-type',
    states: '/program/states/'
  },
  institutions: {
    create: '/institutes/create',
    list: '/institutes/get-all-institutions',
    overview: (id: string) => `/institutes/institutions/${id}/overview`,
    byId: (id: string) => `/institutes/by-id/${id}`,
    update: (id: string) => `/institutes/update/${id}`,
    updateStatus: (id: string) => `/institutes/update/ ${id}/status`,
  },
  employee: {
    create: '/employee/create',
    list: '/employee/get-all-institute',
    detail: (id: string) => `/employee/${id}`,
    update: (id: string) => `/employee/update/${id}`,
    updateStatus: (id: string) => `/employee/update/status/${id}`,
    allInstitute: '/employee/get-all-institute',
  },
  bankDetail: {
    create: '/bank',
    list: '/bank',
    detail: (id: string) => `/bank/${id}`,
    update: (id: string) => `/bank/${id}`,
    delete: (id: string) => `/bank/${id}`,
  },
  feeStructure: {
    create: '/fee-structures',
    list: '/fee-structures',
    detail: (id: string) => `/fee-structures/${id}`,
    update: (id: string) => `/fee-structures/${id}`,
    publish: (id: string) => `/fee-structures/${id}/publish`,
    publishStudentFee: (id: string) => `/student-fee-item/publish/${id}`,
    deactivate: (id: string) => `/fee-structures/${id}/deactivate`,

  },
  auth: {
    logout: '/auth/logout',
  },
} as const;
