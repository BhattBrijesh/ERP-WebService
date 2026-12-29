import { useRef, useEffect, useState } from 'react';
import './EmailVerification.css';
import { StyledButton } from '../../../Components/ui/StyledButton';
import { useLocation, useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { usePostRequest } from '../../../hooks/useApi';
import type {
  IVerifyOtpPayload,
  IVerifyOtpResponse,
  ISendOtpPayload,
  ISendOtpResponse,
  OtpPurpose,
} from './EmailVerificationType';
import { ROUTES } from '../../../routes/paths';
import { toast } from 'react-toastify';
import StyledTypography from '../../../Components/ui/StyledTypography';

const OTP_LENGTH = 6;
const RESEND_SECONDS = 60;

const VERIFY_OTP_URL: Record<OtpPurpose, string> = {
  'forgot-password': '/auth/email/verify-forgot-otp',
  'verify-email': '/auth/email/verify-otp',
};

type OtpFormValues = {
  digit0: string;
  digit1: string;
  digit2: string;
  digit3: string;
  digit4: string;
  digit5: string;
};

const digitNames: (keyof OtpFormValues)[] = [
  'digit0',
  'digit1',
  'digit2',
  'digit3',
  'digit4',
  'digit5',
];

function maskEmail(email: string) {
  const [name, domain] = email.split('@');
  if (!domain) return email;
  const masked = 'x'.repeat(Math.max(name.length - 2, 0));
  return `${masked}${name.slice(-2)}@${domain}`;
}

function EmailVerificationContent() {
  const navigate = useNavigate();
  const location = useLocation();
  const { email, purpose = 'forgot-password' } =
    (location.state as { email?: string; purpose?: OtpPurpose } | null) ?? {};

  const [secondsLeft, setSecondsLeft] = useState(RESEND_SECONDS);
  const [resendLoading, setResendLoading] = useState(false);
  const [resendMessage, setResendMessage] = useState('');
  const inputRefs = useRef<(HTMLInputElement | null)[]>([]);

  const { postRequest, loading, error } = usePostRequest<
    IVerifyOtpResponse,
    IVerifyOtpPayload
  >();
  const { postRequest: postResend } = usePostRequest<
    ISendOtpResponse,
    ISendOtpPayload
  >();

  const otpSentRef = useRef(false);
  useEffect(() => {
    if (purpose !== 'verify-email' || !email || otpSentRef.current) return;
    otpSentRef.current = true;
    const otpPurpose = 'EMAIL_VERIFY';
    postResend('/auth/email/send-otp', {
      email,
      purpose: otpPurpose,
      isResend: false,
    }).catch(() => {
      toast.error('Could not send OTP. Please use Resend OTP.');
    });
  }, [purpose, email, postResend]);

  useEffect(() => {
    if (error) {
      toast.error(error);
    }
  }, [error]);

  const {
    watch,
    setValue,
    setError,
    clearErrors,
    formState: { errors },
  } = useForm<OtpFormValues>({
    defaultValues: {
      digit0: '',
      digit1: '',
      digit2: '',
      digit3: '',
      digit4: '',
      digit5: '',
    },
  });

  const values = watch();

  const isTimerRunning = secondsLeft > 0;

  useEffect(() => {
    if (!isTimerRunning) return;
    const timer = setInterval(() => {
      setSecondsLeft((s) => s - 1);
    }, 1000);

    return () => clearInterval(timer);
  }, [isTimerRunning]);

  function formatTime(seconds: number) {
    const m = String(Math.floor(seconds / 60)).padStart(2, '0');
    const s = String(seconds % 60).padStart(2, '0');
    return `${m}:${s}`;
  }

  function handleDigitChange(index: number, rawValue: string) {
    const digit = rawValue.replace(/[^0-9]/g, '').slice(-1);
    setValue(digitNames[index], digit, { shouldValidate: true });
    clearErrors(digitNames[index]);
    clearErrors('root');
    if (digit && index < OTP_LENGTH - 1) {
      inputRefs.current[index + 1]?.focus();
    }
  }

  function handleKeyDown(
    index: number,
    e: React.KeyboardEvent<HTMLInputElement>,
  ) {
    if (e.key === 'Backspace' && !values[digitNames[index]] && index > 0) {
      inputRefs.current[index - 1]?.focus();
    }
  }

  function handlePaste(e: React.ClipboardEvent<HTMLInputElement>) {
    e.preventDefault();
    const pasted = e.clipboardData
      .getData('text')
      .replace(/[^0-9]/g, '')
      .slice(0, OTP_LENGTH);
    if (!pasted) return;
    pasted.split('').forEach((char, i) => {
      setValue(digitNames[i], char, { shouldValidate: true });
      clearErrors(digitNames[i]);
    });
    const nextEmptyIndex =
      pasted.length < OTP_LENGTH ? pasted.length : OTP_LENGTH - 1;
    inputRefs.current[nextEmptyIndex]?.focus();
  }

  async function handleVerify() {
    if (!email) {
      toast.error(
        'Email is missing. Please restart the password reset process.',
      );
      navigate(ROUTES.LOGIN);
      return;
    }

    const emptyIndexes = digitNames
      .map((name, index) => (!values[name] ? index : -1))
      .filter((index) => index !== -1);

    if (emptyIndexes.length > 0) {
      emptyIndexes.forEach((index) => {
        setError(digitNames[index], { message: 'Required' });
      });
      inputRefs.current[emptyIndexes[0]]?.focus();
      return;
    }

    const otp = digitNames.map((name) => values[name]).join('');

    try {
      const result = await postRequest(VERIFY_OTP_URL[purpose], {
        email,
        otp,
      });
      if (result?.success) {
        if (purpose === 'verify-email') {
          toast.success('Email verified successfully. Please login.');
          navigate(ROUTES.LOGIN, {
            replace: true,
            state: { email, emailVerified: true },
          });
          return;
        }
        const resetToken = result.data?.resetToken;
        navigate(ROUTES.RESET_PASSWORD, {
          state: { email, resetToken, from: location.pathname },
        });
      }
    } catch (err) {
      console.error('OTP verification failed:', err);
    }
  }

  async function handleResend() {
    if (secondsLeft > 0 || !email) return;

    setResendLoading(true);
    setResendMessage('');
    setResendMessage('');
    const otpPurpose =
      purpose === 'forgot-password' ? 'FORGOT_PASSWORD' : 'EMAIL_VERIFY';
    const isResend = true;
    try {
      await postResend('/auth/email/send-otp', {
        email,
        purpose: otpPurpose,
        isResend,
      });
      setSecondsLeft(RESEND_SECONDS);
      digitNames.forEach((name) => {
        setValue(name, '');
        clearErrors(name);
      });
      clearErrors('root');
      inputRefs.current[0]?.focus();
      setResendMessage('OTP resent successfully.');
    } catch (err) {
      toast.error(
        err.response?.data?.message ||
          'Failed to resend OTP. Please try again.',
      );
      setResendMessage('Failed to resend OTP. Please try again.');
      console.error('Resend OTP failed:', err);
    } finally {
      setResendLoading(false);
    }
  }

  const rootErrorMessage = errors.root?.message;

  return (
    <div className="rightContainer">
      <div className="rightMainContainer">
        <div className="updatedContent">
          <StyledTypography
            title="OTP Verification"
            fontSize={'28px'}
            fontWeight={'600'}
          />
          {email && (
            <p className="otpSubText">
              Enter the 6-digit code sent to{' '}
              <span className="otpEmail">{maskEmail(email)}</span>
            </p>
          )}

          <div className="otpDigits">
            {digitNames.map((name, index) => (
              <input
                key={name}
                ref={(el) => {
                  inputRefs.current[index] = el;
                }}
                type="text"
                inputMode="numeric"
                pattern="[0-9]*"
                maxLength={1}
                className={`otpValue ${errors[name] ? 'otpValueError' : ''}`}
                value={values[name]}
                onChange={(e) => handleDigitChange(index, e.target.value)}
                onKeyDown={(e) => handleKeyDown(index, e)}
                onPaste={handlePaste}
              />
            ))}
          </div>

          {rootErrorMessage && <p className="showError">{rootErrorMessage}</p>}

          <StyledButton
            title="Verify"
            onClick={handleVerify}
            disabled={loading}
          />

          <div className="otpResendRow">
            <span className="otpResendText">Didn't receive the email? </span>
            {secondsLeft > 0 ? (
              <span className="otpResendTimer">
                Resend in {formatTime(secondsLeft)}
              </span>
            ) : (
              <button
                type="button"
                className="otpResendLink"
                onClick={handleResend}
                disabled={resendLoading}
              >
                {resendLoading ? 'Resending...' : 'Resend OTP'}
              </button>
            )}
          </div>

          {/* {resendMessage && <p className="otpResendMessage">{resendMessage}</p>} */}
        </div>
      </div>
    </div>
  );
}
export default EmailVerificationContent;
