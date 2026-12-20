import { JSX } from 'react';
import NavbarLinks from '../NavbarLinks/NavbarLinks';

export default function BottomNavbar(): JSX.Element {
  return (
    <nav className='fixed bottom-1 left-0 right-0 mx-auto w-[90vw] max-w-[36rem] rounded-pill text-light font-medium text-xs z-15 md:hidden bg-white/5 backdrop-blur-[2px] border-1 border-overlay/40 shadow-centered-tiny basic-after-definitions after:bg-overlay/40 after:rounded-pill'>
      <NavbarLinks type='bottom' />
    </nav>
  );
}
