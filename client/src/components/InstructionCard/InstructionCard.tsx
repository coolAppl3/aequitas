import { JSX } from 'react';
import Button from '../Button/Button';

type InstructionCardProps = {
  title: string;
  description: string;
  btnTitle: string;
  btnDisabled: boolean;
  onClick: () => void;
};

export default function InstructionCard({
  title,
  description,
  btnTitle,
  btnDisabled = false,
  onClick,
}: InstructionCardProps): JSX.Element {
  return (
    <div className='grid gap-1 overflow-hidden text-secondary'>
      <h4 className='font-bold'>{title}</h4>

      {description.split('\n').map((descriptionLine: string, index: number) => (
        <p
          className='text-sm'
          key={index}
        >
          {descriptionLine}
        </p>
      ))}

      <Button
        className='bg-secondary border-secondary text-light w-full mt-1'
        disabled={btnDisabled}
        onClick={onClick}
      >
        {btnTitle}
      </Button>
    </div>
  );
}
