// src/Components/AddBranchModal/AddBranchValidation.ts
import * as Yup from 'yup';

export const addBranchValidationSchema = Yup.object().shape({
  name: Yup.string()
    .trim()
    .required('Branch name is required')
    .min(2, 'Branch name must be at least 2 characters')
    .max(100, 'Branch name cannot exceed 100 characters'),

  code: Yup.string()
    .trim()
    .required('Branch code is required')
    .max(30, 'Branch code cannot exceed 30 characters')
    .matches(
      /^[A-Za-z0-9-_]+$/,
      'Only letters, numbers, hyphen and underscore are allowed',
    ),

  type: Yup.string().required('Branch type is required'),

  board: Yup.string().when('type', {
    is: (type: string) => type?.toLowerCase() !== 'college',
    then: (schema) => schema.required('Board/Affiliation is required'),
    otherwise: (schema) => schema.notRequired(),
  }),

  contactNumber: Yup.string()
    .trim()
    .required('Contact number is required')
    .matches(/^\d{10}$/, 'Enter a valid 10-digit mobile number'),

  countryCode: Yup.string().required(),

  email: Yup.string()
    .trim()
    .required('Email address is required')
    .email('Enter a valid email address'),

  address: Yup.string()
    .trim()
    .required('Address is required')
    .max(250, 'Address cannot exceed 250 characters'),

  city: Yup.string().trim().required('City is required'),

  state: Yup.string().required('State is required'),

  pinCode: Yup.string()
    .trim()
    .required('PIN code is required')
    .matches(/^\d{6}$/, 'Enter a valid 6-digit PIN code'),

  contactPersonName: Yup.string()
    .trim()
    .required('Contact person name is required'),

  contactPersonEmail: Yup.string()
    .trim()
    .required('Contact person email is required')
    .email('Enter a valid email address'),

  configurationType: Yup.string()
    .oneOf(['START_FROM_SCRATCH', 'COPY_EXISTING_BRANCH'])
    .required('Please select a configuration type'),

  sourceBranchId: Yup.string().when('configurationType', {
    is: 'COPY_EXISTING_BRANCH',
    then: (schema) => schema.required('Please select a branch to copy from'),
    otherwise: (schema) => schema.notRequired(),
  }),

  isMainBranch: Yup.boolean(),
});
