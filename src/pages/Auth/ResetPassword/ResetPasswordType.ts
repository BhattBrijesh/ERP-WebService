export interface IResetPasswordPayload {
    email: string;
    newPassword: string;
    resetToken: string;
}

export interface IResetPasswordResponse {
    success: boolean;
    message: string;
    data?: {
        email: string;
    }

}
export interface IVerifyOtpResponse {
    success: boolean;
    message: string;
    data: {
        resetToken: string;
    };
}