import axios, { AxiosError } from 'axios';

type AxiosErrorResponseData = {
  message: string;
  reason?: string;
  resData?: unknown;
};

export type ApiErrorData = {
  status: number;
  errMessage: string;
  errReason?: string;
  errResData?: unknown;
};

export function getApiErrorData(err: unknown): ApiErrorData | null {
  if (!axios.isAxiosError(err)) {
    return null;
  }

  const axiosError: AxiosError<AxiosErrorResponseData> = err;

  if (!axiosError.status || !axiosError.response) {
    return null;
  }

  return {
    status: axiosError.status,
    errMessage: axiosError.response.data.message,
    errReason: axiosError.response.data.reason,
    errResData: axiosError.response.data.resData,
  };
}
