import { JSX } from 'react/jsx-runtime';
import useAuth from '../../../../hooks/useAuth';
import { NavLink } from 'react-router-dom';
import SignInIcon from '../../../../assets/svg/SignInIcon.svg?react';
import BottomNavbarAccountMenu from '../BottomNavbarAccountMenu/BottomNavbarAccountMenu';

export default function BottomNavbarButtons(): JSX.Element {
  const { authStatus } = useAuth();

  if (authStatus === 'loading') {
    return <div></div>;
  }

  if (authStatus === 'authenticated') {
    return <BottomNavbarAccountMenu />;
    return <></>;
  }

  return (
    <NavLink
      to='/sign-in'
      className={({ isActive }) =>
        isActive ? `text-cta ${navLinkClassname}` : navLinkClassname
      }
    >
      <SignInIcon className='w-[2.8rem] h-[2.8rem]' />
      <span>Sign in</span>
    </NavLink>
  );
}

const navLinkClassname: string =
  'border-r-1 border-r-light-gray last:border-r-transparent flex flex-col justify-center items-center shrink-0 gap-[4px]';
