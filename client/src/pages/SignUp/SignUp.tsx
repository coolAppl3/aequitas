import { JSX } from 'react/jsx-runtime';
import Head from '../../components/Head/Head';
import Container from '../../components/Container/Container';
import { ChangeEvent, SubmitEvent, useEffect, useReducer, useState } from 'react';
import signUpFormValidationReducer, {
  initialSignUpFormValidationState,
} from './signUpFormValidationReducer';
import DefaultFormGroup from '../../components/DefaultFormGroup/DefaultFormGroup';
import PasswordFormGroup from '../../components/PasswordFormGroup/PasswordFormGroup';
import CheckboxFormGroup from '../../components/CheckboxFormGroup/CheckboxFormGroup';
import { Link, NavigateFunction, useNavigate } from 'react-router-dom';
import Button from '../../components/Button/Button';
import useCalendar from '../../hooks/useCalendar';
import { getDateString } from '../../utils/globalUtils';
import { validateDateOfBirthTimestamp } from '../../utils/validation/accountValidation';
import { DisplayToastMessageFunction } from '../../contexts/ToastMessageContext';
import useToastMessage from '../../hooks/useToastMessage';
import { signUpService } from '../../services/accountServices';
import useHandleApiError, { HandleApiErrorFunction } from '../../hooks/useHandleApiError';
import useAuth from '../../hooks/useAuth';

export default function SignUp(): JSX.Element {
  const [{ formData, formErrors }, dispatch] = useReducer(
    signUpFormValidationReducer,
    initialSignUpFormValidationState
  );
  const [acceptedTerms, setAcceptedTerms] = useState<boolean>(false);
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
  const [dateOfBirthErrorMessage, setDateOfBirthErrorMessage] = useState<string | null>();

  const { startTimestampsMap, displayCalendar } = useCalendar();
  const displayToastMessage: DisplayToastMessageFunction = useToastMessage();
  const navigate: NavigateFunction = useNavigate();
  const handleApiError: HandleApiErrorFunction = useHandleApiError();
  const { setAuthStatus } = useAuth();

  const dateOfBirthTimestamp: number | undefined = startTimestampsMap.get('dateOfBirth');

  useEffect(() => {
    if (!dateOfBirthTimestamp) {
      return;
    }

    const newDateOfBirthErrorMessage: string | null =
      validateDateOfBirthTimestamp(dateOfBirthTimestamp);
    setDateOfBirthErrorMessage(newDateOfBirthErrorMessage);
  }, [dateOfBirthTimestamp]);

  async function handleSubmit(e: SubmitEvent): Promise<void> {
    e.preventDefault();

    if (isSubmitting) {
      return;
    }

    setIsSubmitting(true);

    if (!allFieldsValid() || !dateOfBirthTimestamp) {
      setIsSubmitting(false);
      return;
    }

    const { email, username, displayName, password } = formData;

    try {
      const { publicAccountId } = (
        await signUpService({ dateOfBirthTimestamp, email, username, displayName, password })
      ).data;

      navigate(`/sign-up/verification?publicAccountId=${publicAccountId}`);
      displayToastMessage('Account created.', 'success');
    } catch (err: unknown) {
      console.log(err);
      const { isHandled, status, errMessage, errReason } = handleApiError(err);

      if (isHandled) {
        return;
      }

      if (errReason === 'signedIn') {
        setAuthStatus('authenticated');
        return;
      }

      if (status === 400 || status === 409) {
        errReason && dispatch({ type: 'addFieldError', payload: { errMessage, errReason } });
        return;
      }
    } finally {
      setIsSubmitting(false);
    }
  }

  function allFieldsValid(): boolean {
    const newDateOfBirthErrorMessage: string | null =
      validateDateOfBirthTimestamp(dateOfBirthTimestamp);
    setDateOfBirthErrorMessage(newDateOfBirthErrorMessage);

    dispatch({ type: 'validateAllFields', payload: null });
    const newState = signUpFormValidationReducer(
      { formData, formErrors },
      { type: 'validateAllFields', payload: null }
    );

    if (newDateOfBirthErrorMessage) {
      displayToastMessage(newDateOfBirthErrorMessage, 'error');
      return false;
    }

    for (const errorMessage of Object.values(newState.formErrors)) {
      if (errorMessage) {
        displayToastMessage(errorMessage, 'error');
        return false;
      }
    }

    if (!acceptedTerms) {
      displayToastMessage('You must accept our Terms of Service.', 'error');
      return false;
    }

    return true;
  }

  return (
    <>
      <Head
        title='Sign Up - Aequitas'
        metaDescription='Sign up and get started. Aequitas is completely free.'
      />

      <main className='py-4 h-available flex justify-center items-center'>
        <Container>
          <div className='py-3 px-2 overflow-hidden basic-after-definitions after:bg-primary after:brightness-105 rounded-sm shadow-simple max-w-[36rem] mx-auto grid gap-2'>
            <h1 className='text-secondary text-xl 3xs:text-2xl font-bold mb-2'>
              Sign up to Aequitas
            </h1>

            <form
              id='sign-up-form'
              className='grid grid-cols-1 gap-2'
              onSubmit={handleSubmit}
            >
              <div className='flex flex-col justify-center items-start gap-[6px] '>
                <label
                  htmlFor='date-of-birth'
                  className='text-sm font-medium text-title'
                >
                  Date of birth
                </label>

                <button
                  type='button'
                  id='date-of-birth'
                  onClick={() => displayCalendar('start', 'dateOfBirth')}
                  className={`w-full h-4 p-1 rounded border-1 hover:border-cta outline-0 text-description text-start text-sm transition-colors cursor-pointer ${dateOfBirthErrorMessage ? 'border-danger animate-shake' : 'border-description/75'}`}
                >
                  {dateOfBirthTimestamp && getDateString(dateOfBirthTimestamp)}
                </button>

                <span
                  className={`text-[12px] font-medium text-danger leading-[1.2] break-words ${dateOfBirthErrorMessage ? 'block' : 'hidden'}`}
                >
                  {dateOfBirthErrorMessage}
                </span>
              </div>

              <DefaultFormGroup
                id='email'
                label='Email'
                autoComplete='email'
                errorMessage={formErrors.email}
                value={formData.email}
                onChange={(e: ChangeEvent<HTMLInputElement>) =>
                  isSubmitting || dispatch({ type: 'validateField', payload: e })
                }
              />

              <DefaultFormGroup
                id='username'
                label='Username'
                autoComplete='username'
                errorMessage={formErrors.username}
                value={formData.username}
                onChange={(e: ChangeEvent<HTMLInputElement>) =>
                  isSubmitting || dispatch({ type: 'validateField', payload: e })
                }
              />

              <DefaultFormGroup
                id='displayName'
                label='Display Name'
                autoComplete='displayName'
                errorMessage={formErrors.displayName}
                value={formData.displayName}
                onChange={(e: ChangeEvent<HTMLInputElement>) =>
                  isSubmitting || dispatch({ type: 'validateField', payload: e })
                }
              />

              <PasswordFormGroup
                id='password'
                label='Password'
                autoComplete='new-password'
                errorMessage={formErrors.password}
                value={formData.password}
                onChange={(e: ChangeEvent<HTMLInputElement>) =>
                  isSubmitting || dispatch({ type: 'validateField', payload: e })
                }
              />

              <PasswordFormGroup
                id='confirmPassword'
                label='Confirm password'
                autoComplete='new-password'
                errorMessage={formErrors.confirmPassword}
                value={formData.confirmPassword}
                onChange={(e: ChangeEvent<HTMLInputElement>) =>
                  isSubmitting || dispatch({ type: 'validateField', payload: e })
                }
              />

              <CheckboxFormGroup
                id='termsOfService'
                label={
                  <>
                    I have read and agree to Aequitas'{' '}
                    <Link
                      className='link relative'
                      to='/terms-of-service'
                      target='_blank'
                    >
                      Terms of Service
                    </Link>
                    .
                  </>
                }
                isChecked={acceptedTerms}
                disabled={isSubmitting}
                onClick={() => isSubmitting || setAcceptedTerms((prev) => !prev)}
              />

              <Button
                isSubmitBtn
                className='bg-cta border-cta'
                disabled={isSubmitting}
              >
                Submit
              </Button>
            </form>

            <div className='text-secondary text-sm'>
              <p className='mb-1'>
                Already have an account?{' '}
                <Link
                  to='/sign-in'
                  className='link'
                >
                  Sign in
                </Link>{' '}
                instead.
              </p>
              <p>
                Trying to verify your account?{' '}
                <Link
                  to='/sign-up/verification'
                  className='link'
                >
                  Continue your account verification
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
