import { JSX, MouseEventHandler, ReactNode } from 'react';

type ButtonProps = {
  children: ReactNode;
  className?: string;
  title?: string;
  ariaLabel?: string;
  disabled?: boolean;
  isSubmitBtn?: boolean;
  onClick?: MouseEventHandler<HTMLButtonElement>;
};

export default function Button({
  children,
  className,
  title,
  ariaLabel,
  disabled = false,
  isSubmitBtn = false,
  onClick,
}: ButtonProps): JSX.Element {
  return (
    <button
      type={isSubmitBtn ? 'submit' : 'button'}
      disabled={disabled}
      title={title}
      aria-label={ariaLabel}
      onClick={onClick}
      className={`block min-w-fit py-1 px-[2.4rem] font-bold text-base text-center leading-[2.2rem] rounded border-1 transition-all ease-in-out not-disabled:active:scale-97 ${
        className || ''
      } ${disabled ? 'opacity-25 cursor-default hover:brightness-100' : 'cursor-pointer hover:brightness-75'}`}
    >
      {children}
    </button>
  );
}
