import { JSX } from 'react/jsx-runtime';
import Container from '../../../../components/Container/Container';
import FeatureCard from './components/FeatureCard/FeatureCard';

export default function Features(): JSX.Element {
  return (
    <section className='py-4 bg-secondary text-light'>
      <Container>
        <h2 className='text-4xl font-bold mb-2'>All you need in once place.</h2>

        <div className='grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-2'>
          <FeatureCard
            title='Fast and intuitive'
            description='A straightforward interface for you to get things done hassle-free.'
          />

          <FeatureCard
            title='Powerful'
            description={`Search, filter, and sort your bills to better find what you're looking for.`}
          />

          <FeatureCard
            title='Insights and statistics'
            description='Get useful insights and statistics based on your usage.'
          />

          <FeatureCard
            title='History'
            description='Keep track of all your bill collections to reference back if needed.'
          />

          <FeatureCard
            title='Inline calculations'
            description='Do math while entering values. No need for a calculator on the side.'
          />

          <FeatureCard
            title='Social features'
            description='Add your friends to further streamline the process and share results.'
          />
        </div>
      </Container>
    </section>
  );
}
