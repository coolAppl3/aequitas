import { JSX } from 'react/jsx-runtime';
import { isValidUuid, validateCode } from '../../utils/validation/globalValidation';
import { ChangeEvent, SubmitEvent, useCallback, useEffect, useState } from 'react';
import { NavigateFunction, useNavigate, useParams } from 'react-router-dom';
import useConfirmModal from '../../hooks/useConfirmModal';
import { DisplayToastMessageFunction } from '../../contexts/ToastMessageContext';
import useToastMessage from '../../hooks/useToastMessage';
import useHandleApiError, { HandleApiErrorFunction } from '../../hooks/useHandleApiError';
import useAuth from '../../hooks/useAuth';
import { minuteMilliseconds } from '../../utils/constants/globalConstants';
import Head from '../../components/Head/Head';
import DefaultFormGroup from '../../components/DefaultFormGroup/DefaultFormGroup';
import Container from '../../components/Container/Container';
import Button from '../../components/Button/Button';
import useInfoModal from '../../hooks/useInfoModal';
import {
  confirmAccountRecoveryService,
  resendAccountRecoveryEmailService,
} from '../../services/accountServices';
import { getDateAndTimeString } from '../../utils/globalUtils';

export default function AccountRecovery(): JSX.Element {
  const [recoveryCodeValue, setRecoveryCodeValue] = useState<string>('');
  const [recoveryCodeErrorMessage, setRecoveryCodeErrorMessage] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
  const [isResendingEmail, setIsResendingEmail] = useState<boolean>(false);
  const [emailsSentCount, setEmailsSentCount] = useState<number>(1);
  const [emailResentTimestamp, setEmailResentTimestamp] = useState<number>(0);

  const { publicAccountId } = useParams();
  const navigate: NavigateFunction = useNavigate();
  const { displayConfirmModal } = useConfirmModal();
  const displayToastMessage: DisplayToastMessageFunction = useToastMessage();
  const handleApiError: HandleApiErrorFunction = useHandleApiError();
  const { setAuthStatus } = useAuth();
  const { displayInfoModal } = useInfoModal();

  const handleInvalidPublicAccountId: () => void = useCallback(
    () =>
      displayInfoModal({
        title: 'Invalid account ID.',
        description: `The account ID in your URL is invalid.\nClick the link in your recovery email to obtain the correct account ID.`,
        btnTitle: 'Go to homepage',
        onClick: () => navigate('/'),
      }),
    [displayInfoModal, navigate]
  );

  useEffect(() => {
    if (!publicAccountId || !isValidUuid(publicAccountId)) {
      handleInvalidPublicAccountId();
    }
  }, [publicAccountId, handleInvalidPublicAccountId]);

  async function handleSubmit(e: SubmitEvent): Promise<void> {
    e.preventDefault();

    if (isSubmitting || !publicAccountId) {
      return;
    }

    setIsSubmitting(true);

    if (!allFieldsValid()) {
      setIsSubmitting(false);
      return;
    }

    const recoveryCode: string = recoveryCodeValue;

    try {
      const { authSessionCreated } = (
        await confirmAccountRecoveryService({ publicAccountId, recoveryCode })
      ).data;

      authSessionCreated && setAuthStatus('authenticated');
      navigate(authSessionCreated ? '/account' : '/sign-in');
      displayToastMessage('Account recovered.');
    } catch (err: unknown) {
      console.log(err);
      const { isHandled, errMessage, errReason, errResData } = handleApiError(err);

      if (isHandled) {
        return;
      }

      if (errReason === 'signedIn') {
        setAuthStatus('authenticated');
        return;
      }

      if (errReason === 'invalidPublicAccountId') {
        handleInvalidPublicAccountId();
        return;
      }

      if (errReason === 'invalidRecoveryCode' || errReason === 'incorrectRecoveryCode') {
        setRecoveryCodeErrorMessage(errMessage);
        return;
      }

      if (errReason === 'requestNotFound') {
        displayConfirmModal({
          title: errMessage,
          description: `Your account recovery request doesn't exist or has expired.`,
          confirmBtnTitle: 'Start over',
          cancelBtnTitle: 'Go to homepage',
          onConfirm: () => navigate('/recovery/start'),
          onCancel: () => navigate('/'),
          isDangerous: false,
        });

        return;
      }

      if (errReason !== 'requestSuspended' && errReason !== 'incorrectRecoveryCode_suspended') {
        return;
      }

      if (typeof errResData !== 'object' || errResData === null) {
        return;
      }

      if (
        !('expiryTimestamp' in errResData) ||
        typeof errResData.expiryTimestamp !== 'number' ||
        !Number.isInteger(errResData.expiryTimestamp)
      ) {
        return;
      }

      const isFinalFailedRecoveryAttempt: boolean =
        errReason === 'incorrectRecoveryCode_suspended';

      isFinalFailedRecoveryAttempt && setRecoveryCodeErrorMessage(errMessage);
      displayInfoModal({
        title: errMessage,
        description: `Recovery request ${isFinalFailedRecoveryAttempt ? 'has been' : 'was'} suspended due to the number of failed attempts.\nYou can try again after ${getDateAndTimeString(errResData.expiryTimestamp)}.`,
        btnTitle: 'Go to homepage.',
        onClick: () => navigate('/'),
      });
    } finally {
      setIsSubmitting(false);
    }
  }

  async function handleResendEmail(): Promise<void> {
    if (isResendingEmail || !publicAccountId) {
      return;
    }

    if (emailsSentCount >= 3) {
      displayToastMessage('Sent recovery emails limit reached.');
      return;
    }

    if (Date.now() - emailResentTimestamp < minuteMilliseconds) {
      displayToastMessage('Must wait a minute before resending.');
      return;
    }

    setIsResendingEmail(true);

    try {
      const { recoveryEmailsSent } = (
        await resendAccountRecoveryEmailService({ publicAccountId })
      ).data;

      setEmailsSentCount(recoveryEmailsSent);
      setEmailResentTimestamp(Date.now());

      displayToastMessage('Email resent.');
    } catch (err: unknown) {
      console.log(err);
      const { isHandled, errMessage, errReason } = handleApiError(err);

      if (isHandled) {
        return;
      }

      if (errReason === 'signedIn') {
        setAuthStatus('authenticated');
        return;
      }

      if (errReason === 'invalidPublicAccountId') {
        handleInvalidPublicAccountId();
        return;
      }

      if (errReason === 'requestNotFound') {
        displayConfirmModal({
          title: 'Recovery request not found.',
          description: `Your account recovery request doesn't exist or has expired.`,
          confirmBtnTitle: 'Sign up again',
          cancelBtnTitle: 'Go to homepage',
          onConfirm: () => navigate('/sign-up'),
          onCancel: () => navigate('/'),
          isDangerous: false,
        });
      }
    } finally {
      setIsResendingEmail(false);
    }
  }

  function allFieldsValid(): boolean {
    const newRecoveryCodeErrorMessage: string | null = validateRecoveryCode(recoveryCodeValue);

    setRecoveryCodeErrorMessage(newRecoveryCodeErrorMessage);
    newRecoveryCodeErrorMessage && displayToastMessage(newRecoveryCodeErrorMessage);

    return newRecoveryCodeErrorMessage === null;
  }

  return (
    <>
      <Head
        title='Account Recovery - Aequitas'
        metaDescription='Complete your account recovery process.'
      />

      <main className='py-4 h-available flex justify-center items-center animate-pop-out-gentle'>
        <Container>
          <div className='py-3 px-2 overflow-hidden basic-after-definitions after:bg-primary after:brightness-105 rounded-sm shadow-simple max-w-[36rem] mx-auto grid gap-2'>
            <header className='text-sm text-secondary'>
              <h1 className='text-xl 3xs:text-2xl font-bold mb-2'>Account Recovery</h1>

              <p className='mb-1'>Enter the recovery code you received via email below.</p>
              <p>
                Did not receive an email?{' '}
                <button
                  type='button'
                  className='link'
                  onClick={handleResendEmail}
                >
                  Resend email
                </button>
                .
              </p>
            </header>

            <form
              id='sign-up-form'
              className='grid grid-cols-1 gap-2'
              onSubmit={handleSubmit}
            >
              <DefaultFormGroup
                id='recoveryCode'
                label='Recovery code'
                autoComplete='recoveryCode'
                maxLength={8}
                errorMessage={recoveryCodeErrorMessage}
                value={recoveryCodeValue}
                onChange={(e: ChangeEvent<HTMLInputElement>) => {
                  if (isSubmitting) {
                    return;
                  }

                  const newValue: string = e.target.value.toUpperCase();
                  const newErrorMessage: string | null = validateRecoveryCode(newValue);

                  setRecoveryCodeValue(newValue);
                  setRecoveryCodeErrorMessage(newErrorMessage);
                }}
              />

              <Button
                isSubmitBtn
                className='bg-cta border-cta'
                disabled={isSubmitting}
              >
                Recover account
              </Button>
            </form>
          </div>
        </Container>
      </main>
    </>
  );
}

function validateRecoveryCode(value: string): string | null {
  return validateCode(value, 'Recovery');
}
