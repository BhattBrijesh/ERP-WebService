import type { AddEmployeeForm } from '@/types/employee';

import type { SelectOption } from '@/Components/ui/FormSelect';

export const EMPTY_EMPLOYEE_FORM: AddEmployeeForm = {
  name: '',
  code: '',
  biometricCode: '',
  designation: '',
  department: '',
  gender: '',
  dateOfBirth: '',
  dateOfJoining: '',
  addressLine1: '',
  city: '',
  state: '',
  pinCode: '',
  role: '',
  phone: '',
  email: '',
  aadhaarNumber: '',
  pan: '',
  uan: '',
  epfNumber: '',
  bankName: '',
  accountNumber: '',
  ifscCode: '',
  accountHolderName: '',
  terminationDate: '',
  terminationReason: '',
  type: '',
  bankBranchName: '',
  aadhaarCard: null,
  panCard: null,
  degree: null,
  isActive: true,
};

export const GENDER_OPTIONS: SelectOption[] = [
  { label: 'Male', value: 'MALE' },
  { label: 'Female', value: 'FEMALE' },
  { label: 'Other', value: 'OTHER' },
];

export const STATUS_OPTIONS = [
  { label: 'Active', value: 'ACTIVE' },
  { label: 'Inactive', value: 'INACTIVE' },
];
