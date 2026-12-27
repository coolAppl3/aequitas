import { JSX } from 'react/jsx-runtime';
import Container from '../../../../components/Container/Container';
import Button from '../../../../components/Button/Button';

export default function Hero(): JSX.Element {
  return (
    <section
      id='hero'
      className='h-[70svh]'
    >
      <Container className='flex flex-col justify-center items-start'>
        <div className='text-secondary'>
          <h1 className='text-[46px] font-bold whitespace-pre-line leading-[1] mb-2'>
            {'Splitting bills made simple,\nas it should be.'}
          </h1>
          <p className='text-lg mb-2 md:max-w-6/10'>
            Effortlessly sail through the arduous task of splitting multiple bills, with
            features meant to streamline the process.
          </p>
          <Button className='bg-cta border-cta text-dark w-full sm:w-fit'>Get started</Button>
        </div>
      </Container>
    </section>
  );
}
