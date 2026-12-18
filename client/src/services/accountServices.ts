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
