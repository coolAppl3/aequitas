import { JSX } from 'react/jsx-runtime';
import Head from '../../components/Head/Head';
import Hero from './sections/Hero/Hero';
import Features from './sections/Features/Features';
import JoinAequitas from './sections/JoinAequitas/JoinAequitas';

export default function Home(): JSX.Element {
  return (
    <>
      <Head
        title='Home - Aequitas'
        metaDescription='Split your bills fairly and efficiently without the usual hassle.'
      />

      <main>
        <Hero />
        <Features />
        <JoinAequitas />
      </main>
    </>
  );
}
