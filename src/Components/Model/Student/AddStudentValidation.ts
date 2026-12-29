import * as Yup from 'yup';
import dayjs from 'dayjs';

const today = () => dayjs().startOf('day');

const dateOfBirth = Yup.string()
  .required()
  .test('dob-valid', 'Please enter a valid date of birth', (v) => {
    if (!v) return true;

    return dayjs(v, 'YYYY-MM-DD', true).isValid();
  })
  .test('dob-not-future', 'Date of birth cannot be in the future', (v) => {
    if (!v) return true;

    return dayjs(v).isBefore(today()) || dayjs(v).isSame(today(), 'day');
  });

const pinCode = Yup.string()
  .matches(/^[1-9][0-9]{5}$/, 'Please enter a valid 6-digit PIN code')
  .required();

const studentName = Yup.string()
  .trim()
  .required('Student Name is required')
  .max(50, 'Student Name cannot exceed 50 characters')
  .matches(
    /^[A-Za-z]+(?:[ .'-][A-Za-z]+)*$/,
    'Please enter a valid Student Name',
  );

const parentName = Yup.string()
  .trim()
  .required('Parent Name is required')
  .max(50, 'Parent Name cannot exceed 50 characters')
  .matches(
    /^[A-Za-z]+(?:[ .'-][A-Za-z]+)*$/,
    'Please enter a valid Parent Name',
  );

export const addStudentValidationSchema = (isRollNoAuto = false) =>
  Yup.object().shape({
    studentName: studentName,
    admissionNo: Yup.string().required('Admission number is required'),

    // Roll No is only required when the class config is MANUAL
    rollNo: isRollNoAuto
      ? Yup.string().notRequired()
      : Yup.string().required('Roll number is required'),

    dob: dateOfBirth,
    gender: Yup.string().required('Gender is required'),
    classId: Yup.string().required('Class is required'),
    sectionId: Yup.string().required('Section is required'),
    academicYearId: Yup.string(),
    addressLine1: Yup.string().required('Address is required'),
    city: Yup.string().required('City is required'),
    state: Yup.string().required('State is required'),

    pinCode: pinCode,

    parentName: parentName,
    contactNumber: Yup.string()
      .required('Contact number is required')
      .matches(/^[0-9]{10}$/, 'Must be a 10-digit number'),
    email: Yup.string()
      .email('Invalid email format')
      .required('Email is required'),
    relationship: Yup.string().required('Relationship is required'),
    photo: Yup.mixed().nullable(),
  });
