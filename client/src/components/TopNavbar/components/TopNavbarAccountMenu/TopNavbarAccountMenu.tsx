import { JSX } from 'react/jsx-runtime';
import MenuIcon from '../../../../assets/svg/MenuIcon.svg?react';
import PersonIcon from '../../../../assets/svg/PersonIcon.svg?react';
import SignOutIcon from '../../../../assets/svg/SignOutIcon.svg?react';
import CrossIcon from '../../../../assets/svg/CrossIcon.svg?react';
import Button from '../../../Button/Button';
import { useState } from 'react';
import { NavigateFunction, useNavigate } from 'react-router-dom';
import useConfirmModal from '../../../../hooks/useConfirmModal';
import useSignOut from '../../../../hooks/useSignOut';
import { SignOutFunction } from '../../../../contexts/SignOutContext';

export default function TopNavbarAccountMenu(): JSX.Element {
  const [isOpen, setIsOpen] = useState<boolean>(false);

  const navigate: NavigateFunction = useNavigate();
  const { displayConfirmModal, removeConfirmModal } = useConfirmModal();
  const signOut: SignOutFunction = useSignOut();

  return (
    <div className='relative hidden md:block'>
      <Button
        className='p-1! border-2 border-light rounded-full relative'
        title={isOpen ? 'Close menu' : 'Open menu'}
        ariaLabel={isOpen ? 'Close account menu' : 'Open account menu'}
        onClick={() => setIsOpen(isOpen ? false : true)}
      >
        <MenuIcon className={`w-2 h-2 ${isOpen ? 'text-cta' : 'text-light'}`} />
      </Button>

      <Button
        className={`p-1! border-0! border-dark bg-dark rounded-full absolute z-0 top-0 left-0 duration-150 ${isOpen ? 'scale-100 opacity-100 -translate-x-6' : 'scale-50 opacity-0'}`}
        title='My account'
        ariaLabel='My account'
        onClick={() => navigate('/account')}
      >
        <PersonIcon className='w-[1.6rem] h-[1.6rem] text-light' />
      </Button>

      <Button
        className={`p-1! border-0! border-dark bg-dark rounded-full absolute z-0 top-0 left-0 duration-250 ${isOpen ? 'scale-100 opacity-100 -translate-x-[42.43px] translate-y-[42.43px]' : 'scale-50 opacity-0'}`}
        title='New collection'
        ariaLabel='New collection'
        onClick={() => navigate('/new-collection')}
      >
        <CrossIcon className='w-[1.6rem] h-[1.6rem] text-light' />
      </Button>

      <Button
        className={`p-1! border-0! border-dark bg-dark rounded-full absolute z-0 top-0 left-0 duration-350 ${isOpen ? 'scale-100 opacity-100 translate-y-6' : 'scale-50 opacity-0'}`}
        title='Sign out'
        ariaLabel='Sign out'
        onClick={() => {
          setIsOpen(false);

          displayConfirmModal({
            title: 'Are you sure you want to sign out?',
            confirmBtnTitle: 'Sign out',
            cancelBtnTitle: 'Cancel',
            isDangerous: false,
            onCancel: removeConfirmModal,
            onConfirm: async () => {
              removeConfirmModal();
              await signOut();
            },
          });
        }}
      >
        <SignOutIcon className='w-[1.6rem] h-[1.6rem] text-danger' />
      </Button>
    </div>
  );
}
