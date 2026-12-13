import { JSX, MouseEventHandler, useEffect, useRef, useState } from 'react';
import Button from '../Button/Button';

type MandatoryConfirmModalProps = {
  confirmBtnTitle: string;
  cancelBtnTitle: string;

  onConfirm: MouseEventHandler<HTMLButtonElement>;
  onCancel: MouseEventHandler<HTMLButtonElement>;

  isDangerous: boolean;
};

export type ConfirmModalProps = MandatoryConfirmModalProps &
  ({ title: string; description?: string } | { title?: string; description: string }) &
  (
    | { otherBtnTitle: string; onOtherAction: MouseEventHandler<HTMLButtonElement> }
    | { otherBtnTitle?: undefined; onOtherAction?: undefined }
  );

export default function ConfirmModal({
  title,
  description,

  confirmBtnTitle,
  cancelBtnTitle,
  otherBtnTitle,

  onConfirm,
  onCancel,
  onOtherAction,

  isDangerous,
}: ConfirmModalProps): JSX.Element {
  const [isVisible, setIsVisible] = useState<boolean>(false);
  const modalRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    setIsVisible(true);
    modalRef.current?.focus();

    return () => {
      modalRef.current = null;
    };
  }, []);

  return (
    <div
      className='fixed top-0 left-0 w-full h-screen bg-overlay z-10 flex justify-center items-center outline-none text-secondary'
      tabIndex={0}
      ref={modalRef}
    >
      <div
        className={`grid gap-1 w-[32rem] max-w-[32rem] py-3 px-2 mx-2 rounded-sm bg-primary border-1 border-cta/15 shadow-simple break-words overflow-hidden transition-all ${
          isVisible ? 'translate-y-0 opacity-100' : 'translate-y-3 opacity-0'
        }`}
      >
        {title && <h4 className='font-bold overflow-hidden'>{title}</h4>}

        {description &&
          description.split('\n').map((descriptionLine: string, index: number) => (
            <p
              key={index}
              className='text-sm overflow-hidden'
            >
              {descriptionLine}
            </p>
          ))}

        <div className='mt-1 grid gap-1'>
          <Button
            className={`text-dark ${isDangerous ? 'bg-danger border-danger' : 'bg-cta border-cta'}`}
            onClick={onConfirm}
          >
            {confirmBtnTitle}
          </Button>

          <Button
            className='bg-primary border-secondary'
            onClick={onCancel}
          >
            {cancelBtnTitle}
          </Button>

          {otherBtnTitle && (
            <Button
              className='bg-secondary border-secondary text-light mt-1'
              onClick={onOtherAction}
            >
              {otherBtnTitle}
            </Button>
          )}
        </div>
      </div>
    </div>
  );
}
