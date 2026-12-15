import { JSX } from 'react/jsx-runtime';
import Head from '../../components/Head/Head';
import Container from '../../components/Container/Container';
import { useReducer } from 'react';
import signUpFormValidationReducer, {
  initialSignUpFormValidationState,
} from './signUpFormValidationReducer';

export default function SignUp(): JSX.Element {
  const [{ formData, formErrors }, dispatch] = useReducer(
    signUpFormValidationReducer,
    initialSignUpFormValidationState
  );

  return (
    <>
      <Head
        title='Sign Up - Aequitas'
        metaDescription='Sign up and get started. Aequitas is completely free.'
      />

      <main className='py-4 h-available flex justify-center items-center'>
        <Container>
          <div className='py-3 px-2 overflow-hidden basic-after-definitions after:bg-primary after:brightness-105 rounded-sm shadow-simple max-w-[36rem] mx-auto grid gap-2'>
            {/* TODO: continue implementation */}
          </div>
        </Container>
      </main>
    </>
  );
}
