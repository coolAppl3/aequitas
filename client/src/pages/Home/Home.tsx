import { JSX } from 'react/jsx-runtime';
import Head from '../../components/Head/Head';
import Hero from './sections/Hero/Hero';

export default function Home(): JSX.Element {
  return (
    <>
      <Head
        title='Home - Aequitas'
        metaDescription='Split your bills fairly and efficiently without the usual hassle.'
      />

      <main className='h-available'>
        <Hero />
      </main>
    </>
  );
}
