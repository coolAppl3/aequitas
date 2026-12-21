import { JSX } from 'react/jsx-runtime';
import { Location, NavLink, useLocation } from 'react-router-dom';
import HomeIcon from '../../assets/svg/HomeIcon.svg?react';
import SignOutIcon from '../../assets/svg/SignOutIcon.svg?react';
import CrossIcon from '../../assets/svg/CrossIcon.svg?react';
import MultipleCardsIcon from '../../assets/svg/MultipleCardsIcon.svg?react';
import PersonIcon from '../../assets/svg/PersonIcon.svg?react';
import useAuth from '../../hooks/useAuth';
import useConfirmModal from '../../hooks/useConfirmModal';
import useSignOut from '../../hooks/useSignOut';
import { SignOutFunction } from '../../contexts/SignOutContext';

type NavbarLinksProps = {
  type: 'top' | 'bottom';
};

export default function NavbarLinks({ type }: NavbarLinksProps): JSX.Element {
  const { pathname }: Location = useLocation();
  const { authStatus } = useAuth();
  const signOut: SignOutFunction = useSignOut();
  const { displayConfirmModal, removeConfirmModal } = useConfirmModal();

  return (
    <div
      className={`h-full ${type === 'top' ? 'w-[400px]' : 'w-full'} grid grid-cols-5 rounded-pill relative`}
    >
      <NavLink
        to='/home'
        className={({ isActive }) =>
          isActive || pathname === '/'
            ? `text-cta ${authenticatedNavLinkClassname}`
            : authenticatedNavLinkClassname
        }
      >
        <HomeIcon className='w-2 h-2' />
      </NavLink>

      {authStatus === 'authenticated' && (
        <>
          <button
            type='button'
            className={authenticatedNavLinkClassname}
            onClick={() =>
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
              })
            }
          >
            <SignOutIcon className='w-2 h-2' />
          </button>

          <NavLink
            to='/new-collection'
            className={({ isActive }) =>
              `${authenticatedNavLinkClassname} ${isActive ? 'text-cta' : ''}`
            }
          >
            <CrossIcon className='w-2 h-2' />
          </NavLink>

          <NavLink
            to='/collections'
            className={({ isActive }) =>
              `${authenticatedNavLinkClassname} ${isActive ? 'text-cta' : ''}`
            }
          >
            <MultipleCardsIcon className='w-2 h-2' />
          </NavLink>

          <NavLink
            to='/account'
            className={({ isActive }) =>
              `${authenticatedNavLinkClassname} ${isActive ? 'text-cta' : ''}`
            }
          >
            <PersonIcon className='w-2 h-2' />
          </NavLink>

          <div
            className={`bg-overlay/40 rounded-pill absolute top-0 left-0 h-full w-1/5 z-0 transition-transform ease-in-out
              ${pathname.startsWith('/new-collection') ? 'translate-x-[200%]' : ''}
              ${pathname.startsWith('/collections') ? 'translate-x-[300%]' : ''}
              ${pathname.startsWith('/account') ? 'translate-x-[400%]' : ''}
              ${
                ['/', '/home', '/new-collection', '/collections', '/account'].includes(pathname)
                  ? ''
                  : 'hidden!'
              }
              `}
          ></div>
        </>
      )}

      {authStatus === 'unauthenticated' && (
        <>
          <NavLink
            to='/sign-in'
            className={({ isActive }) =>
              `${unauthenticatedNavLinkClassname} ${isActive ? 'text-cta' : ''}`
            }
          >
            Sign in
          </NavLink>
          <NavLink
            to='/sign-up'
            className={({ isActive }) =>
              `${unauthenticatedNavLinkClassname} ${isActive ? 'text-cta' : ''}`
            }
          >
            Sign up
          </NavLink>

          <div
            className={`bg-overlay/40 rounded-pill absolute top-0 left-0 h-full z-0 transition-transform ease-in-out
              ${pathname === '/sign-in' || pathname === '/sign-up' ? 'col=span-2 w-2/5' : 'col-span-1 w-1/5'}
              ${pathname === '/sign-in' ? 'translate-x-1/2' : ''}
              ${pathname === '/sign-up' ? 'translate-x-[150%]' : ''}
              ${['/', '/home', '/sign-in', '/sign-up'].includes(pathname) ? '' : 'hidden!'}`}
          ></div>
        </>
      )}
    </div>
  );
}

const authenticatedNavLinkClassname: string =
  'py-1 px-2 w-full rounded-pill flex justify-center items-center';

const unauthenticatedNavLinkClassname: string =
  'col-span-2 text-sm w-full h-full flex justify-center items-center text-center font-bold rounded-pill';
