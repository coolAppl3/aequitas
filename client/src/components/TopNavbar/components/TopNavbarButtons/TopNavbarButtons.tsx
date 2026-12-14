import { JSX } from 'react/jsx-runtime';
import useAuth from '../../../../hooks/useAuth';
import { NavigateFunction, useLocation, useNavigate } from 'react-router-dom';
import Button from '../../../Button/Button';
import NavbarAccountMenu from '../../../NavbarAccountMenu/NavbarAccountMenu';

export default function TopNavbarButtons(): JSX.Element {
  const { authStatus } = useAuth();
  const { pathname } = useLocation();
  const navigate: NavigateFunction = useNavigate();

  if (authStatus === 'loading') {
    return <></>;
  }

  if (authStatus === 'unauthenticated') {
    return <NavbarAccountMenu type='top' />;
  }

  return (
    <div className='hidden md:flex justify-center items-end gap-1'>
      {pathname === '/sign-in' || (
        <Button
          className='bg-secondary border-light text-light'
          onClick={() => navigate('/sign-in')}
        >
          Sign in
        </Button>
      )}

      {pathname === '/sign-up' || (
        <Button
          className={
            pathname === '/sign-in'
              ? 'bg-light border-light text-dark'
              : 'bg-cta border-cta text-dark'
          }
          onClick={() => navigate('/sign-up')}
        >
          Sign up
        </Button>
      )}
    </div>
  );
}
