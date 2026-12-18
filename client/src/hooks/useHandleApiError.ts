import { useCallback } from 'react';
import useAuth from './useAuth';
import useInfoModal from './useInfoModal';
import { DisplayToastMessageFunction } from '../contexts/ToastMessageContext';
import useToastMessage from './useToastMessage';
import { ApiErrorData, getApiErrorData } from '../utils/errorUtils';

type HandleApiErrorData = ApiErrorData & { isHandled: boolean };
export type HandleApiErrorFunction = (err: unknown) => HandleApiErrorData;

export default function useHandleApiError(): HandleApiErrorFunction {
  const { setAuthStatus } = useAuth();
  const displayToastMessage: DisplayToastMessageFunction = useToastMessage();
  const { displayInfoModal, removeInfoModal } = useInfoModal();

  const handleApiError = useCallback(
    (err: unknown): HandleApiErrorData => {
      let isHandled: boolean = false;
      const apiErrorData: ApiErrorData | null = getApiErrorData(err);

      if (!apiErrorData) {
        displayToastMessage('Something went wrong.', 'error');
        return { isHandled: true, status: 0, errMessage: 'Something went wrong.' };
      }

      const { status, errMessage, errReason, errResData } = apiErrorData;
      displayToastMessage(errMessage, 'error');

      if (status === 500) {
        isHandled = true;
      }

      if (status === 401 && errReason === 'authSessionExpired') {
        setAuthStatus('unauthenticated');
        isHandled = true;
      }

      if (status === 429) {
        displayInfoModal({
          title: 'Please slow down.',
          description: `You're making too many requests and have been suspended.\nYou'll be allowed to make requests again within 30-60 seconds.`,
          btnTitle: 'Okay',
          onClick: removeInfoModal,
        });

        isHandled = true;
      }

      return { isHandled, status, errMessage, errReason, errResData };
    },
    [setAuthStatus, displayToastMessage, displayInfoModal, removeInfoModal]
  );

  return handleApiError;
}
