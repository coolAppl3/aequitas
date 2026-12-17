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
