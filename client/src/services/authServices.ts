import { AxiosResponse } from 'axios';
import axiosInstance from './axiosInstance';

type ValidateAuthSessionServiceData = {
  isValidAuthSession: boolean;
};

export function validateAuthSessionService(
  abortSignal: AbortSignal
): Promise<AxiosResponse<ValidateAuthSessionServiceData>> {
  return axiosInstance.get('/auth/session', { signal: abortSignal });
}

export function signOutService(): Promise<AxiosResponse> {
  return axiosInstance.delete('/auth/session');
}
