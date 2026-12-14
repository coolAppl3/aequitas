import { JSX } from 'react/jsx-runtime';
import Logo from '../../assets/svg/Logo.svg?react';
import Container from '../Container/Container';
import { Link, Location, NavLink, useLocation } from 'react-router-dom';
import TopNavbarButtons from './components/TopNavbarButtons/TopNavbarButtons';

export default function TopNavbar(): JSX.Element {
  const { pathname }: Location = useLocation();

  return (
    <nav className='hidden md:block sticky top-0 left-0 w-full h-6 bg-secondary border-b-1 border-b-cta/40 text-title z-15'>
      <Container className='flex justify-between items-center'>
        <Link
          to='/home'
          className='flex justify-start items-center gap-1'
        >
          <div className='p-1 bg-dark/80 w-fit my-auto rounded-full flex justify-center items-center border-1 border-cta'>
            <Logo className='w-3 h-3' />
          </div>
          <h2 className='font-bold text-2xl text-light'>Aequitas</h2>
        </Link>

        <div className='font-bold hidden md:flex justify-center items-center absolute w-fit h-fit left-0 right-0 mx-auto text-light'>
          <NavLink
            to='/home'
            className={({ isActive }) =>
              isActive || pathname === '/'
                ? `mr-2 after:bg-cta/100 ${navLinkClassname}`
                : `mr-2 ${navLinkClassname}`
            }
          >
            Home
          </NavLink>

          <NavLink
            to='/collections'
            className={({ isActive }) =>
              isActive ? `after:bg-cta/100 ${navLinkClassname}` : navLinkClassname
            }
          >
            Collections
          </NavLink>
        </div>

        <TopNavbarButtons />
      </Container>
    </nav>
  );
}

const navLinkClassname: string =
  'relative after:absolute after:bottom-[-2px] after:left-0 after:w-full after:h-[3px] after:rounded-pill after:bg-cta/0 hover:after:bg-cta/100 after:transition-[background]';
