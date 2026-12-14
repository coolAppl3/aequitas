import { JSX } from 'react';
import { NavLink, Location, useLocation } from 'react-router-dom';
import HomeIcon from '../../assets/svg/HomeIcon.svg?react';
import MultipleCardsIcon from '../../assets/svg/MultipleCardsIcon.svg?react';
import BottomNavbarButtons from './components/BottomNavbarButtons/BottomNavbarButtons';

export default function BottomNavbar(): JSX.Element {
  const { pathname }: Location = useLocation();

  return (
    <nav className='fixed bottom-0 left-0 w-full h-6 bg-secondary border-t-1 border-t-cta/49 text-light font-medium text-xs z-15 md:hidden'>
      <div className='h-full w-full grid grid-cols-3'>
        <NavLink
          to='/home'
          className={({ isActive }) =>
            isActive || pathname === '/' ? `text-cta ${navLinkClassname}` : navLinkClassname
          }
        >
          <HomeIcon className='w-[2.8rem] h-[2.8rem]' />
          <span>Home</span>
        </NavLink>

        <NavLink
          to='/collections'
          className={({ isActive }) =>
            isActive ? `text-cta ${navLinkClassname}` : navLinkClassname
          }
        >
          <MultipleCardsIcon className='w-[2.8rem] h-[2.8rem]' />
          <span>Collections</span>
        </NavLink>

        <BottomNavbarButtons />
      </div>
    </nav>
  );
}

const navLinkClassname: string =
  'border-r-1 border-r-light-gray last:border-r-transparent flex flex-col justify-center items-center shrink-0 gap-[4px]';
