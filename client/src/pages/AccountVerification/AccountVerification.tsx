import { JSX } from 'react/jsx-runtime';
import Head from '../../components/Head/Head';
import Container from '../../components/Container/Container';
import { ChangeEvent, SubmitEvent, useCallback, useEffect, useState } from 'react';
import DefaultFormGroup from '../../components/DefaultFormGroup/DefaultFormGroup';
import Button from '../../components/Button/Button';
import { isValidUuid, validateCode } from '../../utils/validation/globalValidation';
import { NavigateFunction, useNavigate, useParams } from 'react-router-dom';
import useConfirmModal from '../../hooks/useConfirmModal';
import { DisplayToastMessageFunction } from '../../contexts/ToastMessageContext';
import useToastMessage from '../../hooks/useToastMessage';
import {
  confirmAccountVerificationService,
  resendAccountVerificationEmailService,
} from '../../services/accountServices';
import useHandleApiError, { HandleApiErrorFunction } from '../../hooks/useHandleApiError';
import useAuth from '../../hooks/useAuth';
import { minuteMilliseconds } from '../../utils/constants/globalConstants';

export default function AccountVerification(): JSX.Element {
  const [verificationCodeValue, setVerificationCodeValue] = useState<string>('');
  const [verificationCodeErrorMessage, setVerificationCodeErrorMessage] = useState<
    string | null
  >(null);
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

  const handleInvalidPublicAccountId: () => void = useCallback(
    () =>
      displayConfirmModal({
        title: 'Invalid account ID.',
        description: `The account ID in your URL is invalid.\nClick the link in your verification email to obtain the correct account ID.\nAlternatively, you can attempt to locate your verification request.`,
        confirmBtnTitle: 'Locate verification request',
        cancelBtnTitle: 'Go to homepage',
        onConfirm: () => navigate('/sign-up/verification/continue'),
        onCancel: () => navigate('/'),
        isDangerous: false,
      }),
    [displayConfirmModal, navigate]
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

    const verificationCode: string = verificationCodeValue;

    try {
      const { authSessionCreated } = (
        await confirmAccountVerificationService({ publicAccountId, verificationCode })
      ).data;

      authSessionCreated && setAuthStatus('authenticated');
      navigate(authSessionCreated ? '/account' : '/sign-in');
      displayToastMessage('Account verified.', 'success');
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

      if (
        errReason === 'invalidVerificationCode' ||
        errReason === 'incorrectVerificationCode'
      ) {
        setVerificationCodeErrorMessage(errMessage);
        return;
      }

      if (
        errReason === 'requestNotFound' ||
        errReason === 'incorrectVerificationCode_deleted'
      ) {
        displayConfirmModal({
          title:
            errReason === 'requestNotFound'
              ? 'Verification request not found.'
              : 'Account deleted.',
          description:
            errReason === 'requestNotFound'
              ? `Your account verification request doesn't exist or has expired.`
              : `Your account was deleted due to too many failed verification attempts.`,
          confirmBtnTitle: 'Sign up again',
          cancelBtnTitle: 'Go to homepage',
          onConfirm: () => navigate('/sign-up'),
          onCancel: () => navigate('/'),
          isDangerous: false,
        });
      }
    } finally {
      setIsSubmitting(false);
    }
  }

  async function handleResendEmail(): Promise<void> {
    if (isResendingEmail || !publicAccountId) {
      return;
    }

    if (emailsSentCount >= 3) {
      displayToastMessage('Sent verification emails limit reached.', 'error');
      return;
    }

    if (Date.now() - emailResentTimestamp < minuteMilliseconds) {
      displayToastMessage('Must wait a minute before resending.', 'success');
      return;
    }

    setIsResendingEmail(true);

    try {
      const { verificationEmailsSent } = (
        await resendAccountVerificationEmailService({ publicAccountId })
      ).data;

      setEmailsSentCount(verificationEmailsSent);
      setEmailResentTimestamp(Date.now());

      displayToastMessage('Email resent.', 'success');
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
          title: 'Verification request not found.',
          description: `Your account verification request doesn't exist or has expired.`,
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

    // TODO: continue implementation
  }

  function allFieldsValid(): boolean {
    const newVerificationCodeErrorMessage: string | null =
      validateVerificationCode(verificationCodeValue);

    setVerificationCodeErrorMessage(newVerificationCodeErrorMessage);
    newVerificationCodeErrorMessage &&
      displayToastMessage(newVerificationCodeErrorMessage, 'error');

    return newVerificationCodeErrorMessage === null;
  }

  return (
    <>
      <Head
        title='Account Verification - Aequitas'
        metaDescription='Verify your account to complete sign up.'
      />

      <main className='py-4 h-available flex justify-center items-center'>
        <Container>
          <div className='py-3 px-2 overflow-hidden basic-after-definitions after:bg-primary after:brightness-105 rounded-sm shadow-simple max-w-[36rem] mx-auto grid gap-2'>
            <header className='text-sm text-secondary'>
              <h1 className='text-xl 3xs:text-2xl font-bold mb-2'>Account Verification</h1>

              <p className='mb-1'>Enter the verification code you received via email below.</p>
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
                id='verificationCode'
                label='Verification code'
                autoComplete='verificationCode'
                maxLength={8}
                errorMessage={verificationCodeErrorMessage}
                value={verificationCodeValue}
                onChange={(e: ChangeEvent<HTMLInputElement>) => {
                  if (isSubmitting) {
                    return;
                  }

                  const newValue: string = e.target.value.toUpperCase();
                  const newErrorMessage: string | null = validateVerificationCode(newValue);

                  setVerificationCodeValue(newValue);
                  setVerificationCodeErrorMessage(newErrorMessage);
                }}
              />

              <Button
                isSubmitBtn
                className='bg-cta border-cta'
                disabled={isSubmitting}
              >
                Submit
              </Button>
            </form>
          </div>
        </Container>
      </main>
    </>
  );
}

function validateVerificationCode(value: string): string | null {
  return validateCode(value, 'Verification');
}
