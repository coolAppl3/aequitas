import { JSX } from 'react/jsx-runtime';
import Container from '../../../../components/Container/Container';
import Button from '../../../../components/Button/Button';

export default function JoinAequitas(): JSX.Element {
  return (
    <section className='py-4 text-secondary'>
      <Container>
        <div className='sm:w-2/3 lg:w-1/2'>
          <h2 className='text-4xl font-bold mb-2'>Join Aequitas</h2>
          <p className='mb-1'>
            Aequitas is completely free, with everything ready for you to use the moment you
            sign up.
          </p>
          <p className='mb-2'>
            Your data is safely secured and you can delete your account at any time if you
            change your mind.
          </p>

          <div className='flex flex-col-reverse justify-center items-start gap-1 sm:flex-row sm:justify-start sm:items-center'>
            <Button className='border-secondary bg-primary w-full sm:w-fit'>
              View privacy policy
            </Button>
            <Button className='bg-cta border-cta text-dark w-full sm:w-fit'>
              Create an account
            </Button>
          </div>
        </div>
      </Container>
    </section>
  );
}
