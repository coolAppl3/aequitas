import { JSX } from 'react/jsx-runtime';
import MenuIcon from '../../assets/svg/MenuIcon.svg?react';
import PersonIcon from '../../assets/svg/PersonIcon.svg?react';
import SignOutIcon from '../../assets/svg/SignOutIcon.svg?react';
import CrossIcon from '../../assets/svg/CrossIcon.svg?react';
import { useState } from 'react';
import { NavigateFunction, useNavigate } from 'react-router-dom';
import { SignOutFunction } from '../../contexts/SignOutContext';
import useSignOut from '../../hooks/useSignOut';
import useConfirmModal from '../../hooks/useConfirmModal';
import Button from '../Button/Button';

type NavbarAccountMenuProps = {
  type: 'top' | 'bottom';
};

export default function NavbarAccountMenu({ type }: NavbarAccountMenuProps): JSX.Element {
  const [isOpen, setIsOpen] = useState<boolean>(false);

  const navigate: NavigateFunction = useNavigate();
  const { displayConfirmModal, removeConfirmModal } = useConfirmModal();
  const signOut: SignOutFunction = useSignOut();

  return (
    <div className={`relative ${type === 'top' ? 'hidden md:block' : 'm-auto'}`}>
      <Button
        className={`relative p-1! ${type === 'top' ? 'border-2 border-light rounded-full' : 'border-0!'}`}
        title={isOpen ? 'Close menu' : 'Open menu'}
        ariaLabel={isOpen ? 'Close account menu' : 'Open account menu'}
        onClick={() => setIsOpen(isOpen ? false : true)}
      >
        <MenuIcon className={`w-2 h-2 ${isOpen ? 'text-cta' : 'text-light'}`} />
      </Button>

      <Button
        className={`p-1! border-0! border-dark bg-dark rounded-full absolute z-0 top-0 left-0 duration-150 ${isOpen ? `scale-100 opacity-100 ${type === 'top' ? '-translate-x-6' : '-translate-y-5 translate-x-4'}` : 'scale-50 opacity-0'}`}
        title='My account'
        ariaLabel='My account'
        onClick={() => {
          setIsOpen(false);
          navigate('/account');
        }}
      >
        <PersonIcon className='w-[1.6rem] h-[1.6rem] text-light' />
      </Button>

      <Button
        className={`p-1! border-0! border-dark bg-dark rounded-full absolute z-0 top-0 left-0 duration-250 ${isOpen ? `scale-100 opacity-100 ${type === 'top' ? '-translate-x-[42.43px] translate-y-[42.43px]' : '-translate-y-5'}` : 'scale-50 opacity-0'}`}
        title='New collection'
        ariaLabel='New collection'
        onClick={() => {
          setIsOpen(false);
          navigate('/new-collection');
        }}
      >
        <CrossIcon className='w-[1.6rem] h-[1.6rem] text-light' />
      </Button>

      <Button
        className={`p-1! border-0! border-dark bg-dark rounded-full absolute z-0 top-0 left-0 duration-350 ${isOpen ? `scale-100 opacity-100 ${type === 'top' ? 'translate-y-6' : '-translate-y-5 -translate-x-4'}` : 'scale-50 opacity-0'}`}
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
