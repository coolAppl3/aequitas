import { AxiosResponse } from 'axios';
import axiosInstance from './axiosInstance';

type SignUpServicePayload = {
  dateOfBirthTimestamp: number;
  email: string;
  username: string;
  password: string;
  displayName: string;
};

type SignUpServiceData = {
  publicAccountId: string;
};

export function signUpService(
  body: SignUpServicePayload
): Promise<AxiosResponse<SignUpServiceData>> {
  return axiosInstance.post('/accounts/signUp', body);
}

type ContinueAccountVerificationServicePayload = {
  email: string;
};

type ContinueAccountVerificationServiceData = {
  publicAccountId: string;
};

export function continueAccountVerificationService(
  body: ContinueAccountVerificationServicePayload
): Promise<AxiosResponse<ContinueAccountVerificationServiceData>> {
  return axiosInstance.post('/accounts/verification/continue', body);
}

type ResendAccountVerificationEmailServicePayload = {
  publicAccountId: string;
};

type ResendAccountVerificationEmailServiceData = {
  verificationEmailsSent: number;
};

export function resendAccountVerificationEmailService(
  body: ResendAccountVerificationEmailServicePayload
): Promise<AxiosResponse<ResendAccountVerificationEmailServiceData>> {
  return axiosInstance.patch('/accounts/verification/resendEmail', body);
}

type ConfirmAccountVerificationServicePayload = {
  publicAccountId: string;
  verificationCode: string;
};

type ConfirmAccountVerificationServiceData = {
  authSessionCreated: boolean;
};

export function confirmAccountVerificationService(
  body: ConfirmAccountVerificationServicePayload
): Promise<AxiosResponse<ConfirmAccountVerificationServiceData>> {
  return axiosInstance.patch('/accounts/verification/confirm', body);
}

type SignInServicePayload = {
  email: string;
  password: string;
  keepSignedIn: boolean;
};

export function signInService(body: SignInServicePayload): Promise<AxiosResponse> {
  return axiosInstance.post('/accounts/signIn', body);
}

type StartAccountRecoveryServicePayload = {
  email: string;
};

type StartAccountRecoveryServiceData = {
  publicAccountId: string;
};

export function startAccountRecoveryService(
  body: StartAccountRecoveryServicePayload
): Promise<AxiosResponse<StartAccountRecoveryServiceData>> {
  return axiosInstance.post('/accounts/recovery/start', body);
}

type ResendAccountRecoveryEmailServicePayload = {
  publicAccountId: string;
};

export function resendAccountRecoveryEmailService(
  body: ResendAccountRecoveryEmailServicePayload
): Promise<AxiosResponse> {
  return axiosInstance.patch('/accounts/recovery/resendEmail', body);
}

type ConfirmAccountRecoveryServicePayload = {
  publicAccountId: string;
  recoveryCode: string;
};

type ConfirmAccountRecoveryServiceData = {
  authSessionCreated: boolean;
};

export async function confirmAccountRecoveryService(
  body: ConfirmAccountRecoveryServicePayload
): Promise<AxiosResponse<ConfirmAccountRecoveryServiceData>> {
  return axiosInstance.patch('/accounts/recovery/confirm', body);
}
