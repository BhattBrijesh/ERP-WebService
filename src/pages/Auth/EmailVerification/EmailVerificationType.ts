export interface IVerifyOtpPayload {
  email: string;
  otp: string;
}

export interface IVerifyOtpResponse {
  success: boolean;
  message: string;
  data?: {
    resetToken: string;
  };
}

export interface ISendOtpPayload {
  email: string;
}

export interface ISendOtpResponse {
  success: boolean;
  message: string;
}

export interface IVerifyResetOtpPayload {
  email: string;
  otp: string;
}

export interface IVerifyResetOtpResponse {
  success: boolean;
  message: string;
  data?: {
    resetToken: string;
  };
}
export type OtpPurpose = "forgot-password" | "verify-email";
export interface ISendOtpPayload {
  email: string;
  purpose:string
  isResend?:boolean
}

export interface ISendOtpResponse {
  success: boolean;
  message: string;
}