import "./ResetPassword.css";
import { StyledButton } from "../../../Components/ui/StyledButton";
import InputBox from "../../../Components/InputBox/InputBox";
import passwordIcon from "../../../assets/lockIcon.svg";
import { useForm, Controller } from "react-hook-form";
import { useLocation, useNavigate } from "react-router-dom";
import { usePostRequest } from "../../../hooks/useApi";
import type {
  IResetPasswordPayload,
  IResetPasswordResponse,
} from "./ResetPasswordType";
import { ROUTES } from "../../../routes/paths";
import { useEffect } from "react";
import { toast } from "react-toastify";
import StyledTypography from "../../../Components/ui/StyledTypography";

type ResetPasswordFormValues = {
  password: string;
  confirmPassword: string;
};

function ResetPassword() {
  const navigate = useNavigate();
  const location = useLocation();
  const { email, resetToken } =
    (location.state as { email?: string; resetToken?: string }) || {};

  const { postRequest, loading, error } = usePostRequest<
    IResetPasswordResponse,
    IResetPasswordPayload
  >();
  useEffect(() => {
    if (error) {
      toast.error(error);
    }
  }, [error]);

  const {
    control,
    handleSubmit,
    watch,
    formState: { errors },
  } = useForm<ResetPasswordFormValues>({
    defaultValues: { password: "", confirmPassword: "" },
  });

  const passwordValue = watch("password");

  async function onSubmit(formData: ResetPasswordFormValues) {
    try {
      if (!email || !resetToken) {
        toast.error(
          "Missing email or reset token — please restart the password reset process.",
        );
        navigate(ROUTES.LOGIN);
        return;
      }
      const result = await postRequest("/auth/email/reset-password", {
        email,
        newPassword: formData.password,
        resetToken,
      });
      if (result.success) {
        navigate(ROUTES.PASSWORD_UPDATION);
      }
    } catch (err) {
      console.error("Reset password failed:", err);
    }
  }

  return (
    <div className="rightContainer">
      <div className="rightMainContainer">
        <div className="updatedPasswordContent">
          <StyledTypography
            title="Create New Password"
            fontSize={"28px"}
            fontWeight={"600"}
          />

          <form onSubmit={handleSubmit(onSubmit)}>
            <Controller
              name="password"
              control={control}
              rules={{
                required: "Password is required",
                minLength: {
                  value: 8,
                  message: "Password must be at least 8 characters",
                },
                pattern: {
                  value: /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[\W_]).+$/,
                  message:
                    "Must include uppercase, lowercase, number, and special character",
                },
              }}
              render={({ field }) => (
                <InputBox
                  image={passwordIcon}
                  label="Password"
                  type="password"
                  value={field.value}
                  setValue={field.onChange}
                  Error={errors.password?.message}
                />
              )}
            />

            <Controller
              name="confirmPassword"
              control={control}
              rules={{
                required: "Please confirm your password",
                validate: (value) =>
                  value === passwordValue || "Passwords do not match",
              }}
              render={({ field }) => (
                <InputBox
                  image={passwordIcon}
                  label="Confirm New Password"
                  type="password"
                  value={field.value}
                  setValue={field.onChange}
                  Error={errors.confirmPassword?.message}
                />
              )}
            />

            <StyledButton
              title={loading ? "Resetting..." : "Reset Password"}
              type="submit"
              disabled={loading}
            />
          </form>
        </div>
      </div>
    </div>
  );
}

export default ResetPassword;
