import './ForgottenPassword.scss';
import { useForm, Controller } from 'react-hook-form';
import InputBox from '../../../Components/InputBox/InputBox';
import emailIcon from '../../../assets/mailIIcon.svg';
import { Link, useNavigate } from 'react-router-dom';
import { StyledButton } from '../../../Components/ui/StyledButton';
import { usePostRequest } from '../../../hooks/useApi';
import StyledTypography from '../../../Components/ui/StyledTypography';
import type {
  IForgotPasswordPayload,
  IForgotPasswordResponse,
} from './ForgottenPasswordType';
import { ROUTES } from '../../../routes/paths';
import { toast } from 'react-toastify';
import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';

type ForgotPasswordFormValues = {
  email: string;
};

function ForgotPassword() {
  const navigate = useNavigate();
  const location = useLocation();

  const email = location.state?.email || '';
  const { postRequest, loading, error } = usePostRequest<
    IForgotPasswordResponse,
    IForgotPasswordPayload
  >();
  useEffect(() => {
    if (error) {
      toast.error(error);
    }
  }, [error]);

  const {
    control,
    handleSubmit,
    formState: { errors },
  } = useForm<ForgotPasswordFormValues>({
    defaultValues: { email: email },
  });

  async function onSubmit(formData: ForgotPasswordFormValues) {
    try {
      const result = await postRequest('/auth/email/forgot-password', {
        email: formData.email,
      });
      if (result?.success) {
        navigate(ROUTES.EMAIL_VERIFICATION, {
          state: {
            email: formData.email,
            otpExpiresAt: result.data?.otpExpiresAt,
            from: location.pathname,
            purpose: 'forgot-password',
          },
        });
      }
    } catch (err) {
      console.error('Failed to send OTP:', err);
    }
  }

  return (
    <div className="rightContainer">
      <div className="rightMainContainer">
        <div className="forgotPasswordContent">
          <StyledTypography
            title="Forgot Password"
            fontSize={'28px'}
            fontWeight={'600'}
            align={'center'}
          />

          <div className="forgotPasswordText">
            <p>
              Enter your registered email address and we'll send you an OTP to
              reset your password.
            </p>
          </div>

          <form
            className="inputForgotBox"
            onSubmit={handleSubmit(onSubmit)}
            noValidate
          >
            <Controller
              name="email"
              control={control}
              rules={{
                required: 'Email is required!',
                pattern: {
                  value: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
                  message: 'Please enter a valid email address',
                },
              }}
              render={({ field }) => (
                <InputBox
                  image={emailIcon}
                  label="Email Address"
                  type="email"
                  value={field.value}
                  setValue={field.onChange}
                  Error={errors.email?.message}
                />
              )}
            />

            <StyledButton
              title={loading ? 'Sending...' : 'Send OTP'}
              type="submit"
              disabled={loading}
            />

            <Link to={ROUTES.LOGIN} style={{ textDecoration: 'none' }}>
              <StyledTypography
                color="#1A4277"
                fontWeight={500}
                title="Back to Login"
                fontSize="14px"
              />
            </Link>
          </form>
        </div>
      </div>
    </div>
  );
}

export default ForgotPassword;
