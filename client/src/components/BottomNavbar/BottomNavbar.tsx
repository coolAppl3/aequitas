import { JSX } from 'react';
import NavbarLinks from '../NavbarLinks/NavbarLinks';

export default function BottomNavbar(): JSX.Element {
  return (
    <nav className='fixed! bottom-1 left-0 right-0 mx-auto w-[90vw] max-w-[36rem] rounded-pill liquid-glass after:rounded-pill font-medium text-xs z-15 md:hidden'>
      <NavbarLinks type='bottom' />
    </nav>
  );
}
