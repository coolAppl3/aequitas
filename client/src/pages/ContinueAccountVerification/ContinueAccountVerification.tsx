import { JSX } from 'react/jsx-runtime';
import Head from '../../components/Head/Head';
import Container from '../../components/Container/Container';
import { NavigateFunction, useNavigate } from 'react-router-dom';
import Button from '../../components/Button/Button';
import DefaultFormGroup from '../../components/DefaultFormGroup/DefaultFormGroup';
import { ChangeEvent, SubmitEvent, useState } from 'react';
import { validateEmail } from '../../utils/validation/accountValidation';
import { DisplayToastMessageFunction } from '../../contexts/ToastMessageContext';
import useToastMessage from '../../hooks/useToastMessage';
import { continueAccountVerificationService } from '../../services/accountServices';
import useHandleApiError, { HandleApiErrorFunction } from '../../hooks/useHandleApiError';
import useAuth from '../../hooks/useAuth';

export default function ContinueAccountVerification(): JSX.Element {
  const [emailValue, setEmailValue] = useState<string>('');
  const [emailErrorMessage, setEmailErrorMessage] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);

  const navigate: NavigateFunction = useNavigate();
  const displayToastMessage: DisplayToastMessageFunction = useToastMessage();
  const handleApiError: HandleApiErrorFunction = useHandleApiError();
  const { setAuthStatus } = useAuth();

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
      const { publicAccountId } = (await continueAccountVerificationService({ email })).data;

      navigate(`/verification/${publicAccountId}`);
      displayToastMessage('Verification request found.');
    } catch (err: unknown) {
      console.log(err);
      const { errMessage, errReason } = handleApiError(err);

      if (errReason === 'signedIn') {
        setAuthStatus('authenticated');
        return;
      }

      if (errReason === 'invalidEmail' || errReason === 'requestNotFound') {
        setEmailErrorMessage(errMessage);
      }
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
        title='Find Verification Request - Aequitas'
        metaDescription='Find your account verification request.'
      />

      <main className='py-4 h-available flex justify-center items-center animate-pop-out-gentle'>
        <Container>
          <div className='py-3 px-2 overflow-hidden basic-after-definitions after:bg-primary after:brightness-105 rounded-sm shadow-simple max-w-[36rem] mx-auto grid gap-2'>
            <header className='text-sm text-secondary'>
              <h1 className='text-xl 3xs:text-2xl font-bold mb-2'>Find verification request</h1>

              <p className='mb-1'>Enter the email you used for signing up below.</p>
              <p>Unverified accounts are automatically deleted after 20 minutes.</p>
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
                Find request
              </Button>
            </form>
          </div>
        </Container>
      </main>
    </>
  );
}
