import { JSX, useEffect } from 'react';
import { Location, Outlet, useLocation } from 'react-router-dom';
import CommonProviders from './CommonProviders';
import TopNavbar from './components/TopNavbar/TopNavbar';

export default function App(): JSX.Element {
  const { pathname }: Location = useLocation();
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);

  return (
    <CommonProviders>
      <TopNavbar />
      <Outlet />
    </CommonProviders>
  );
}
