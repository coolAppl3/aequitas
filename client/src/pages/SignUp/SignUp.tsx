import { JSX } from 'react/jsx-runtime';
import Head from '../../components/Head/Head';
import Container from '../../components/Container/Container';
import { ChangeEvent, useReducer, useState } from 'react';
import signUpFormValidationReducer, {
  initialSignUpFormValidationState,
} from './signUpFormValidationReducer';
import DefaultFormGroup from '../../components/DefaultFormGroup/DefaultFormGroup';
import PasswordFormGroup from '../../components/PasswordFormGroup/PasswordFormGroup';
import CheckboxFormGroup from '../../components/CheckboxFormGroup/CheckboxFormGroup';
import { Link } from 'react-router-dom';
import Button from '../../components/Button/Button';

export default function SignUp(): JSX.Element {
  const [{ formData, formErrors }, dispatch] = useReducer(
    signUpFormValidationReducer,
    initialSignUpFormValidationState
  );
  const [termsOfServiceAccepted, setTermsOfServiceAccepted] = useState<boolean>(false);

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
              onSubmit={() => {
                // TODO: continue implementation
              }}
            >
              <DefaultFormGroup
                id='email'
                label='Email'
                autoComplete='email'
                errorMessage={formErrors.email}
                value={formData.email}
                onChange={(e: ChangeEvent<HTMLInputElement>) =>
                  dispatch({ type: 'validateField', payload: e })
                }
              />

              <DefaultFormGroup
                id='username'
                label='Username'
                autoComplete='username'
                errorMessage={formErrors.username}
                value={formData.username}
                onChange={(e: ChangeEvent<HTMLInputElement>) =>
                  dispatch({ type: 'validateField', payload: e })
                }
              />

              <DefaultFormGroup
                id='displayName'
                label='Display Name'
                autoComplete='displayName'
                errorMessage={formErrors.displayName}
                value={formData.displayName}
                onChange={(e: ChangeEvent<HTMLInputElement>) =>
                  dispatch({ type: 'validateField', payload: e })
                }
              />

              <PasswordFormGroup
                id='password'
                label='Password'
                autoComplete='new-password'
                errorMessage={formErrors.password}
                value={formData.password}
                onChange={(e: ChangeEvent<HTMLInputElement>) =>
                  dispatch({ type: 'validateField', payload: e })
                }
              />

              <PasswordFormGroup
                id='confirmPassword'
                label='Confirm password'
                autoComplete='new-password'
                errorMessage={formErrors.confirmPassword}
                value={formData.confirmPassword}
                onChange={(e: ChangeEvent<HTMLInputElement>) =>
                  dispatch({ type: 'validateField', payload: e })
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
                isChecked={termsOfServiceAccepted}
                onClick={() => setTermsOfServiceAccepted((prev) => !prev)}
              />

              <Button
                isSubmitBtn
                className='bg-cta border-cta'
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
