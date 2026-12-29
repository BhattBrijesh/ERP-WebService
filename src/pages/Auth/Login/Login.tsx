import "./Login.scss";
import emailIcon from "../../../assets/mailIIcon.svg";
import passwordIcon from "../../../assets/lockIcon.svg";
import InputBox from "../../../Components/InputBox/InputBox";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { useForm, Controller } from "react-hook-form";
import { usePostRequest } from "../../../hooks/useApi";
import type {
  ICheckAccountPayload,
  ICheckAccountResponse,
  ILoginPayload,
  ILoginResponse,
} from "./LoginType";
import { StyledButton } from "../../../Components/ui/StyledButton";
import { useDispatch } from "react-redux";
import {
  setRole,
  setToken,
  setUser,
  setUserName,
  setInstitutionId,
  setLoginPending,
  logout,
} from "../authSlice";
import { toast } from "react-toastify";
import { ROUTES } from "../../../routes/paths";
import { getErrorMessage } from "../../../utils/getErrorMessage";
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import CircularProgress from "@mui/material/CircularProgress";
import CheckCircleOutlineRoundedIcon from "@mui/icons-material/CheckCircleOutlineRounded";
import { getUserInstitutes } from "@/api/userApi";
import { getInstitutionOverview } from "@/api/institutionApi";
import { tokenStorage } from "@/utils/tokenStorage";
import IconButton from "@mui/material/IconButton";

type EmailStatus = "idle" | "checking" | "verified";

const statusStyle = {
  display: "flex",
  alignItems: "center",
  gap: 6,
  fontSize: 12,
  marginTop: 6,
} as const;

const isSuperAdmin = (role?: string) => {
  const r = role?.toUpperCase();
  return r === "SUPER_ADMIN" || r === "SUPERADMIN";
};

function Login() {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const location = useLocation();
  const prefill = location.state as {
    email?: string;
    emailVerified?: boolean;
  } | null;
  const startsVerified = Boolean(prefill?.email && prefill?.emailVerified);

  const { postRequest, loading, error } = usePostRequest<
    ILoginResponse,
    ILoginPayload
  >();
  const { postRequest: postCheck } = usePostRequest<
    ICheckAccountResponse,
    ICheckAccountPayload
  >();

  const [emailStatus, setEmailStatus] = useState<EmailStatus>(
    startsVerified ? "verified" : "idle",
  );
  const emailVerified = emailStatus === "verified";
  const [emailError, setEmailError] = useState("");
  const requestIdRef = useRef(0);
  const checkedEmailRef = useRef<string | null>(
    startsVerified ? (prefill?.email ?? null) : null,
  );

  const emailWrapRef = useRef<HTMLDivElement>(null);
  const [tickTop, setTickTop] = useState<number | null>(null);

  useLayoutEffect(() => {
    const wrap = emailWrapRef.current;
    const input = wrap?.querySelector("input");
    if (!wrap || !input) return;

    const frame = requestAnimationFrame(() => {
      const w = wrap.getBoundingClientRect();
      const i = input.getBoundingClientRect();
      setTickTop(i.top - w.top + i.height / 2);
    });

    // keep typed text from running under the button
    input.style.paddingRight = "44px";

    return () => {
      cancelAnimationFrame(frame);
      input.style.paddingRight = "";
    };
  }, []);

  useEffect(() => {
    if (error) {
      toast.error(error);
    }
  }, [error]);

  useEffect(() => {
    return () => {
      requestIdRef.current += 1;
    };
  }, []);

  const {
    control,
    handleSubmit,
    setValue,
    trigger,
    getValues,
    clearErrors,
    formState: { errors },
  } = useForm({
    defaultValues: { email: prefill?.email ?? "", password: "" },
  });

  function resetEmailCheck() {
    requestIdRef.current += 1;
    checkedEmailRef.current = null;
    setEmailStatus("idle");
    setEmailError("");
    setValue("password", "");
    clearErrors("email");
  }

  async function verifyEmail() {
    if (emailStatus === "verified") return;

    const isValid = await trigger("email");
    if (!isValid) return;

    const email = getValues("email");
    if (checkedEmailRef.current === email) return;
    checkedEmailRef.current = email;

    const requestId = ++requestIdRef.current;
    setEmailError("");
    setEmailStatus("checking");

    try {
      const result = await postCheck("/auth/check-account-status", { email });
      if (requestId !== requestIdRef.current) return;

      const isEmailVerified = result?.data?.isEmailVerified;

      if (typeof isEmailVerified !== "boolean") {
        checkedEmailRef.current = null;
        setEmailStatus("idle");
        setEmailError("Unable to verify email. Please try again.");
        return;
      }

      if (isEmailVerified) {
        setEmailStatus("verified");
        return;
      }

      checkedEmailRef.current = null;
      setEmailStatus("idle");
      toast.info("Your email is not verified. Please verify it with OTP.");
      navigate(ROUTES.EMAIL_VERIFICATION, {
        state: { email, purpose: "verify-email", from: location.pathname },
      });
    } catch (err) {
      if (requestId !== requestIdRef.current) return;
      checkedEmailRef.current = null;
      setEmailStatus("idle");
      setEmailError(getErrorMessage(err));
    }
  }

  function redirectToInstitutionDisabled() {
    navigate(ROUTES.INSTITUTION_DISABLED, { replace: true });
    localStorage.removeItem("userInstitutionId");
    tokenStorage.clearRefresh();
    dispatch(logout());
  }

  async function onSubmit(data: ILoginPayload) {
    const { email, password } = data;

    dispatch(setLoginPending(true));

    try {
      const result = await postRequest("/auth/login", {
        email,
        password,
        source: "WEB",
      });

      if (!result?.success || !result?.data) {
        dispatch(setLoginPending(false));
        toast.error(
          result?.message ||
            "Login failed. Please check your credentials and try again.",
        );
        return;
      }

      const { accessToken, refreshToken, user } = result.data;

      if (refreshToken) tokenStorage.setRefresh(refreshToken);

      dispatch(setToken({ accessToken }));
      dispatch(setUser(user));
      dispatch(setRole(user?.role));
      dispatch(setUserName(user?.fullname));

      if (isSuperAdmin(user?.role)) {
        dispatch(setLoginPending(false));
        navigate(ROUTES.DASHBOARD, { replace: true });
        return;
      }

      try {
        const userId = user?.id;
        if (!userId) {
          redirectToInstitutionDisabled();
          return;
        }

        const links = await getUserInstitutes(userId);
        const activeLink = links.find((l) => l.status === "ACTIVE") ?? links[0];

        if (!activeLink?.institutionId) {
          redirectToInstitutionDisabled();
          return;
        }

        const overview = await getInstitutionOverview(activeLink.institutionId);

        const institution = overview?.institution;

        if (!institution) {
          redirectToInstitutionDisabled();
          return;
        }

        const isInactive =
          institution.isActive === false ||
          (institution.status ?? "").toUpperCase() !== "ACTIVE";

        if (isInactive) {
          redirectToInstitutionDisabled();
          return;
        }

        // Institution is active: safe to enter the app
        dispatch(setInstitutionId(activeLink.institutionId));
        localStorage.setItem(
          "userInstitutionId",
          activeLink.institutionId ?? "",
        );
        dispatch(setLoginPending(false));
        navigate(ROUTES.DASHBOARD, { replace: true });
      } catch (err) {
        console.error("Failed to fetch institution overview:", err);
        redirectToInstitutionDisabled();
      }
    } catch (err) {
      console.error("Login failed:", err);
      dispatch(setLoginPending(false));
      // toast.error("Something went wrong. Please try again.");
    }
  }

  return (
    <div className="rightContainer">
      <div className="rightMainContainer">
        <div className="rightTextContainer">
          <p>Login to access ERP-WebService Admin Panel</p>
        </div>
        <form className="formContainer" onSubmit={handleSubmit(onSubmit)}>
          <Controller
            name="email"
            control={control}
            rules={{
              required: "Email is required!",
              pattern: {
                value: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
                message: "Please enter a valid email address",
              },
            }}
            render={({ field }) => (
              <div
                ref={emailWrapRef}
                style={{ position: "relative" }}
                onKeyDown={(e) => {
                  if (e.key !== "Enter" || emailVerified) return;
                  e.preventDefault();
                  verifyEmail();
                }}
              >
                <InputBox
                  image={emailIcon}
                  label="Email Address"
                  type="email"
                  value={field.value}
                  setValue={(...args: Parameters<typeof field.onChange>) => {
                    field.onChange(...args);
                    resetEmailCheck();
                  }}
                  Error={errors.email?.message || emailError}
                />

                {tickTop !== null && (
                  <IconButton
                    type="button"
                    size="small"
                    onClick={verifyEmail}
                    disabled={emailStatus === "checking"}
                    aria-label={
                      emailVerified ? "Email verified" : "Verify email"
                    }
                    title={
                      emailVerified ? "Email verified" : "Click to verify email"
                    }
                    sx={{
                      position: "absolute",
                      right: 8,
                      top: tickTop,
                      transform: "translateY(-50%)",
                      p: 0.5,
                      cursor: emailVerified ? "default" : "pointer",
                    }}
                  >
                    {emailStatus === "checking" ? (
                      <CircularProgress size={18} />
                    ) : emailVerified ? (
                      <CheckCircleOutlineRoundedIcon
                        style={{ fontSize: 22, color: "#16A34A" }}
                      />
                    ) : (
                      <CheckCircleOutlineRoundedIcon
                        style={{ fontSize: 22, color: "rgba(7, 22, 62, 1)" }}
                      />
                    )}
                  </IconButton>
                )}

                {emailStatus === "checking" && (
                  <div style={{ ...statusStyle, color: "#64748B" }}>
                    <CircularProgress size={14} color="inherit" />
                    <span>Verifying email...</span>
                  </div>
                )}
              </div>
            )}
          />
          <fieldset
            disabled={!emailVerified}
            style={{
              border: 0,
              margin: 0,
              padding: 0,
              minWidth: 0,
              opacity: emailVerified ? 1 : 0.5,
            }}
          >
            <Controller
              name="password"
              control={control}
              rules={{ required: "Password is required!" }}
              render={({ field }) => (
                <InputBox
                  image={passwordIcon}
                  label="Password"
                  type="password"
                  value={field.value}
                  setValue={field.onChange}
                  Error={errors.password?.message}
                  disabled={emailVerified}
                />
              )}
            />
          </fieldset>

          <div className="login-options">
            <label className="remember-me"></label>

            <Link
              to={ROUTES.FORGOT_PASSWORD}
              state={{ email: getValues("email") }}
              className="forgot-password"
            >
              Forgot Password?
            </Link>
          </div>

          <StyledButton
            title="Log In"
            type="submit"
            disabled={loading || !emailVerified}
          />
        </form>
      </div>
    </div>
  );
}

export default Login;
