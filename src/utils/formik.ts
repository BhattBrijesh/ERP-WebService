import type { FormikErrors, FormikHandlers, FormikTouched } from "formik";

interface FormikLike<T> {
  values: T;
  touched: FormikTouched<T>;
  errors: FormikErrors<T>;
  handleChange: FormikHandlers["handleChange"];
  handleBlur: FormikHandlers["handleBlur"];
}

export const getFieldProps = <T extends object>(
  formik: FormikLike<T>,
  name: keyof T & string,
) => {
  const touched = formik.touched[name] as unknown as boolean | undefined;
  const error = formik.errors[name] as unknown as string | undefined;
  const showError = Boolean(touched && error);

  return {
    name,
    value: (formik.values[name] ?? "") as string,
    onChange: formik.handleChange,
    onBlur: formik.handleBlur,
    error: showError,
    helperText: showError ? error : "",
  };
};