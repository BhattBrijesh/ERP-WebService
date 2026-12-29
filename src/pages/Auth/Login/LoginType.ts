export interface ILoginPayload {
  email: string;
  password: string;
  source?: string;
}

export interface IUser {
  id: string;
  mobileNumber: string;
  isMobileVerified: boolean;
  fullname: string;
  countryCode: string;
  email: string;
  isEmailVerified: boolean;
  status: string;
  preferredLanguageId: string | null;
  biometricEnabled: boolean;
  profileImageUrl: string | null;
  role: string;
  lastLoginAt: string;
  createdAt: string;
  updatedAt: string;
}

export interface IPermissions {
  module: string;
  code: string;
}

export interface IAllPermissions {
  id: string;
  roleId: string;
  permissionId: string;
  applicationId: string;
  permissions: IPermissions;
}

export interface ILoginData {
  user: IUser;
  accessToken: string;
  refreshToken: string;
  accessTokenExpiresIn: string;
  refreshTokenExpiresAt: string;
  allPermission: IAllPermissions;
}

export interface ILoginResponse {
  success: boolean;
  message: string;
  data: ILoginData;
}
export interface ICheckAccountPayload {
  email: string;
}

export interface ICheckAccountResponse {
  success: boolean;
  message: string;
  data?: {
    isEmailVerified: boolean;
  };
}
