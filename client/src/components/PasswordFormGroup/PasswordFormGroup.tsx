import { ChangeEventHandler, HTMLInputAutoCompleteAttribute, JSX, Ref, useState } from 'react';
import EyeIcon from '../../assets/svg/EyeIcon.svg?react';
import EyeShutIcon from '../../assets/svg/EyeShutIcon.svg?react';

type PasswordFormGroupProps = {
  id: string;
  label: string;
  autoComplete: 'new-password' | 'current-password';
  value: string;
  errorMessage: string | null;
  onChange: ChangeEventHandler<HTMLInputElement>;
  className?: string;
  ref?: Ref<HTMLInputElement>;
  placeholder?: string;
};

export default function PasswordFormGroup({
  id,
  label,
  autoComplete,
  value,
  errorMessage,
  onChange,
  className,
  ref,
  placeholder,
}: PasswordFormGroupProps): JSX.Element {
  const [isPasswordType, setIsPasswordType] = useState<boolean>(true);

  return (
    <div
      className={`flex flex-col justify-center items-start gap-[6px] text-secondary ${className || ''}`}
    >
      <label
        htmlFor={id}
        className='text-sm font-bold'
      >
        {label}
      </label>

      <div className='relative w-full'>
        <input
          type={isPasswordType ? 'password' : 'text'}
          name={id}
          id={id}
          autoComplete={autoComplete}
          placeholder={placeholder}
          value={value}
          onChange={onChange}
          ref={ref}
          className={`w-full h-4 p-1 rounded border-1 focus:border-cta outline-0 font-medium md:text-sm transition-colors ${
            errorMessage ? 'border-danger animate-shake' : 'border-secondary'
          }`}
        />

        <button
          type='button'
          onClick={() => setIsPasswordType((prev) => !prev)}
          title={`${isPasswordType ? 'Reveal' : 'Hide'} password`}
          aria-label={`${isPasswordType ? 'Reveal' : 'Hide'} password`}
          className='absolute right-0 top-0 bottom-0 my-auto cursor-pointer p-1 transition-all text-secondary hover:text-cta'
        >
          {isPasswordType ? (
            <EyeShutIcon className='w-2 h-2 animate-pop-out' />
          ) : (
            <EyeIcon className='w-2 h-2 animate-pop-out' />
          )}
        </button>
      </div>

      <span
        className={`text-[12px] font-medium text-danger leading-[1.2] break-words ${errorMessage ? 'block' : 'hidden'}`}
      >
        {errorMessage}
      </span>
    </div>
  );
}
