export interface IForgotPasswordPayload {
    email: string;
}

export interface IForgotPasswordResponse {
    success: boolean;
    message: string;
    data?: {
        email: string;
        otpExpiresAt: string;
    };
}