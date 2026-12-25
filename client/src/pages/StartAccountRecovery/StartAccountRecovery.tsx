import { JSX } from 'react/jsx-runtime';
import Head from '../../components/Head/Head';
import Container from '../../components/Container/Container';
import DefaultFormGroup from '../../components/DefaultFormGroup/DefaultFormGroup';
import { ChangeEvent, SubmitEvent, useState } from 'react';
import { validateEmail } from '../../utils/validation/accountValidation';
import Button from '../../components/Button/Button';
import useAuth from '../../hooks/useAuth';
import { NavigateFunction, useNavigate } from 'react-router-dom';
import { DisplayToastMessageFunction } from '../../contexts/ToastMessageContext';
import useToastMessage from '../../hooks/useToastMessage';
import useHandleApiError, { HandleApiErrorFunction } from '../../hooks/useHandleApiError';
import { startAccountRecoveryService } from '../../services/accountServices';
import useInfoModal from '../../hooks/useInfoModal';
import { getDateAndTimeString } from '../../utils/globalUtils';

export default function StartAccountRecovery(): JSX.Element {
  const [emailValue, setEmailValue] = useState<string>('');
  const [emailErrorMessage, setEmailErrorMessage] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);

  const { setAuthStatus } = useAuth();
  const navigate: NavigateFunction = useNavigate();
  const displayToastMessage: DisplayToastMessageFunction = useToastMessage();
  const handleApiError: HandleApiErrorFunction = useHandleApiError();
  const { displayInfoModal } = useInfoModal();

  async function handleSubmit(e: SubmitEvent): Promise<void> {
    e.preventDefault();

    if (isSubmitting) {
      return;
    }

    setIsSubmitting(true);

    if (!allFieldsValid()) {
      setIsSubmitting(false);
      return;
    }

    const email: string = emailValue;

    try {
      const { publicAccountId } = (await startAccountRecoveryService({ email })).data;

      navigate(`/recovery/${publicAccountId}`);
      displayToastMessage('Account recovery started.');
    } catch (err: unknown) {
      console.log(err);
      const { errMessage, errReason, errResData } = handleApiError(err);

      if (errReason === 'signedIn') {
        setAuthStatus('authenticated');
        return;
      }

      if (errReason === 'invalidEmail' || errReason === 'accountNotFound') {
        setEmailErrorMessage(errMessage);
        return;
      }

      if (typeof errResData !== 'object' || errResData === null) {
        return;
      }

      if (
        errReason === 'ongoingRequest' &&
        'publicAccountId' in errResData &&
        typeof errResData.publicAccountId === 'string'
      ) {
        navigate(`/recovery/${errResData.publicAccountId}`);
        return;
      }

      if (errReason !== 'requestSuspended') {
        return;
      }

      if (
        !('expiryTimestamp' in errResData) ||
        typeof errResData.expiryTimestamp !== 'number' ||
        !Number.isInteger(errResData.expiryTimestamp)
      ) {
        return;
      }

      displayInfoModal({
        title: errMessage,
        description: `Recovery request was suspended due to the number of failed attempts.\nYou can try again after ${getDateAndTimeString(errResData.expiryTimestamp)}.`,
        btnTitle: 'Go to homepage.',
        onClick: () => navigate('/'),
      });
    } finally {
      setIsSubmitting(false);
    }
  }
  function allFieldsValid(): boolean {
    const newEmailErrorMessage: string | null = validateEmail(emailValue);

    setEmailErrorMessage(newEmailErrorMessage);
    newEmailErrorMessage && displayToastMessage(newEmailErrorMessage);

    return newEmailErrorMessage === null;
  }

  return (
    <>
      <Head
        title='Account Recovery - Aequitas'
        metaDescription='Recovery your Aequitas account.'
      />

      <main className='py-4 h-available flex justify-center items-center animate-pop-out-gentle'>
        <Container>
          <div className='py-3 px-2 overflow-hidden basic-after-definitions after:bg-primary after:brightness-105 rounded-sm shadow-simple max-w-[36rem] mx-auto grid gap-2'>
            <header className='text-sm text-secondary'>
              <h1 className='text-xl 3xs:text-2xl font-bold mb-2'>Account recovery</h1>

              <p>Enter your account's email below to receive a recovery email.</p>
            </header>

            <form
              id='sign-up-form'
              className='grid grid-cols-1 gap-2'
              onSubmit={handleSubmit}
            >
              <DefaultFormGroup
                id='email'
                label='Email'
                autoComplete='email'
                errorMessage={emailErrorMessage}
                value={emailValue}
                onChange={(e: ChangeEvent<HTMLInputElement>) => {
                  if (isSubmitting) {
                    return;
                  }

                  const newValue: string = e.target.value;
                  const newErrorMessage: string | null = validateEmail(newValue);

                  setEmailValue(newValue);
                  setEmailErrorMessage(newErrorMessage);
                }}
              />

              <Button
                isSubmitBtn
                className='bg-cta border-cta'
                disabled={isSubmitting}
              >
                Send recovery email
              </Button>
            </form>
          </div>
        </Container>
      </main>
    </>
  );
}
