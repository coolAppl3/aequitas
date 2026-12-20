import { JSX } from 'react/jsx-runtime';
import Logo from '../../assets/svg/Logo.svg?react';
import { Link } from 'react-router-dom';

import NavbarLinks from '../NavbarLinks/NavbarLinks';

export default function TopNavbar(): JSX.Element {
  return (
    <nav className='top-navbar hidden md:block sticky top-1 left-0 right-0 mx-auto w-[calc(100%-4rem)] max-w-[1260px] mb-1 h-5 rounded-pill text-light font-medium z-15 bg-white/5 backdrop-blur-[2px] border-1 border-overlay/40 shadow-centered-tiny basic-after-definitions after:bg-overlay/40 after:rounded-pill'>
      <div className='w-full flex justify-between items-center h-full'>
        <Link
          to='/home'
          className='flex justify-start items-center gap-1 px-[4px]'
        >
          <div className='p-1 bg-dark/80 w-fit my-auto rounded-full flex justify-center items-center border-1 border-cta'>
            <Logo className='w-2 h-2' />
          </div>
          <h2 className='font-bold text-2xl'>Aequitas</h2>
        </Link>

        <NavbarLinks type='top' />
      </div>
    </nav>
  );
}
