import { JSX } from 'react/jsx-runtime';

type FeatureCardProps = {
  title: string;
  description: string;
};

export default function FeatureCard({ title, description }: FeatureCardProps): JSX.Element {
  return (
    <div className='p-2 rounded-sm overflow-hidden liquid-glass'>
      <h3 className='text-md font-bold mb-1'>{title}</h3>
      <p>{description}</p>
    </div>
  );
}
