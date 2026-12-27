import { JSX } from 'react/jsx-runtime';
import Head from '../../components/Head/Head';
import Container from '../../components/Container/Container';
import { ChangeEvent, SubmitEvent, useState } from 'react';
import DefaultFormGroup from '../../components/DefaultFormGroup/DefaultFormGroup';
import PasswordFormGroup from '../../components/PasswordFormGroup/PasswordFormGroup';
import CheckboxFormGroup from '../../components/CheckboxFormGroup/CheckboxFormGroup';
import { validateEmail, validatePassword } from '../../utils/validation/accountValidation';
import Button from '../../components/Button/Button';
import { Link, NavigateFunction, useNavigate } from 'react-router-dom';
import { DisplayToastMessageFunction } from '../../contexts/ToastMessageContext';
import useToastMessage from '../../hooks/useToastMessage';
import { signInService } from '../../services/accountServices';
import useAuth from '../../hooks/useAuth';
import useHandleApiError, { HandleApiErrorFunction } from '../../hooks/useHandleApiError';
import useConfirmModal from '../../hooks/useConfirmModal';

export default function SignIn(): JSX.Element {
  const [emailValue, setEmailValue] = useState<string>('');
  const [passwordValue, setPasswordValue] = useState<string>('');
  const [emailErrorMessage, setEmailErrorMessage] = useState<string | null>(null);
  const [passwordErrorMessage, setPasswordErrorMessage] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
  const [keepSignedInValue, setKeepSignedInValue] = useState<boolean>(false);

  const { setAuthStatus } = useAuth();
  const navigate: NavigateFunction = useNavigate();
  const displayToastMessage: DisplayToastMessageFunction = useToastMessage();
  const handleApiError: HandleApiErrorFunction = useHandleApiError();
  const { displayConfirmModal } = useConfirmModal();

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
    const password: string = passwordValue;
    const keepSignedIn: boolean = keepSignedInValue;

    try {
      await signInService({ email, password, keepSignedIn });

      setAuthStatus('authenticated');
      displayToastMessage('Signed in.');
    } catch (err: unknown) {
      console.log(err);
      const { isHandled, status, errMessage, errReason } = handleApiError(err);

      if (isHandled) {
        return;
      }

      if (errReason === 'alreadySignedIn') {
        setAuthStatus('authenticated');
        return;
      }

      if (errReason && [400, 401, 404].includes(status)) {
        const setErrorMessage: ((errorMessage: string | null) => void) | undefined =
          errFieldRecord[errReason];
        setErrorMessage && setErrorMessage(errMessage);

        return;
      }

      if (errReason === 'accountLocked') {
        displayConfirmModal({
          title: errMessage,
          description: 'You can regain access by following the account recovery process.',
          confirmBtnTitle: 'Recover account',
          cancelBtnTitle: 'Go to homepage',
          isDangerous: false,
          onConfirm: () => navigate('/recovery/start'),
          onCancel: () => navigate('/'),
        });
      }
    } finally {
      setIsSubmitting(false);
    }
  }

  function allFieldsValid(): boolean {
    const newEmailErrorMessage: string | null = validateEmail(emailValue);
    const newPasswordErrorMessage: string | null = validatePassword(passwordValue);

    setEmailErrorMessage(newEmailErrorMessage);
    setPasswordErrorMessage(newPasswordErrorMessage);

    for (const errorMessage of [newEmailErrorMessage, newPasswordErrorMessage]) {
      if (!errorMessage) {
        continue;
      }

      displayToastMessage(errorMessage);
      return false;
    }

    return true;
  }

  const errFieldRecord: Record<string, (errorMessage: string | null) => void> = {
    invalidEmail: setEmailErrorMessage,
    accountNotFound: setEmailErrorMessage,

    invalidPassword: setPasswordErrorMessage,
    incorrectPassword_locked: setPasswordErrorMessage,
    incorrectPassword: setPasswordErrorMessage,
  };

  return (
    <>
      <Head
        title='Sign In - Aequitas'
        metaDescription='Sign in to your Aequitas account.'
      />

      <main className='py-4 h-available flex justify-center items-center animate-pop-out-gentle'>
        <Container>
          <div className='py-3 px-2 overflow-hidden basic-after-definitions after:bg-primary after:brightness-105 rounded-sm shadow-simple max-w-[36rem] mx-auto grid gap-2'>
            <h1 className='text-secondary text-xl 3xs:text-2xl font-bold mb-0'>
              Sign in to Aequitas
            </h1>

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

              <PasswordFormGroup
                id='password'
                label='Password'
                autoComplete='new-password'
                errorMessage={passwordErrorMessage}
                value={passwordValue}
                onChange={(e: ChangeEvent<HTMLInputElement>) => {
                  if (isSubmitting) {
                    return;
                  }

                  const newValue: string = e.target.value;
                  const newErrorMessage: string | null = validatePassword(newValue);

                  setPasswordValue(newValue);
                  setPasswordErrorMessage(newErrorMessage);
                }}
              />

              <CheckboxFormGroup
                id='termsOfService'
                label='Keep me signed in'
                isChecked={keepSignedInValue}
                disabled={isSubmitting}
                onClick={() => isSubmitting || setKeepSignedInValue((prev) => !prev)}
              />

              <Button
                isSubmitBtn
                className='bg-cta border-cta'
                disabled={isSubmitting}
              >
                Sign in
              </Button>
            </form>

            <div className='text-description text-sm'>
              <p className='mb-1'>
                Forgot your password or locked your account?{' '}
                <Link
                  to='/recovery/start'
                  className='link'
                >
                  Start account recovery
                </Link>
                .
              </p>

              <p>
                Don't have an account?{' '}
                <Link
                  to='/sign-up'
                  className='link'
                >
                  Sign up
                </Link>
                .
              </p>
            </div>
          </div>
        </Container>
      </main>
    </>
  );
}
