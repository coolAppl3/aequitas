import { JSX } from 'react/jsx-runtime';
import Home from '../pages/Home/Home';
import useAuth from '../hooks/useAuth';
import { Navigate, Outlet, Route, Routes, useLocation } from 'react-router-dom';
import App from '../App';
import { AuthStatus } from '../contexts/AuthContext';
import useHistory from '../hooks/useHistory';
import { useEffect } from 'react';
import LoadingSkeleton from '../components/LoadingSkeleton/LoadingSkeleton';
import NotFound from '../pages/NotFound/NotFound';
import CalendarProvider from '../providers/CalendarProvider';
import SignUp from '../pages/SignUp/SignUp';
import ContinueAccountVerification from '../pages/ContinueAccountVerification/ContinueAccountVerification';
import AccountVerification from '../pages/AccountVerification/AccountVerification';
import SignIn from '../pages/SignIn/SignIn';
import StartAccountRecovery from '../pages/StartAccountRecovery/StartAccountRecovery';
import AccountRecovery from '../pages/AccountRecovery/AccountRecovery';

type RouteDetails = {
  path: string;
  element: JSX.Element;
};

const authOnlyRoutes: RouteDetails[] = [
  // TODO: continue implementation
];

const nonAuthOnlyRoutes: RouteDetails[] = [
  { path: '/sign-in', element: <SignIn /> },
  {
    path: '/sign-up',
    element: (
      <CalendarProvider>
        <SignUp />
      </CalendarProvider>
    ),
  },
  { path: '/verification/continue', element: <ContinueAccountVerification /> },
  { path: '/verification/:publicAccountId', element: <AccountVerification /> },
  { path: '/recovery/start', element: <StartAccountRecovery /> },
  { path: '/recovery/:publicAccountId', element: <AccountRecovery /> },
];

const publicRoutes: RouteDetails[] = [
  { path: '/home', element: <Home /> },
  { path: '*', element: <NotFound /> },
];

export default function Router(): JSX.Element {
  const { authStatus } = useAuth();

  return (
    <Routes>
      <Route
        path='/'
        element={<App />}
      >
        <Route
          index
          element={<Home />}
        />

        {/* auth-only routes */}
        <Route element={<AuthOnlyRoute authStatus={authStatus} />}>
          {authOnlyRoutes.map(({ path, element }: RouteDetails) => (
            <Route
              key={path}
              path={path}
              element={element}
            />
          ))}
        </Route>

        {/* non-auth-only routes */}
        <Route element={<NonAuthOnlyRoute authStatus={authStatus} />}>
          {nonAuthOnlyRoutes.map(({ path, element }: RouteDetails) => (
            <Route
              key={path}
              path={path}
              element={element}
            />
          ))}
        </Route>

        {/* public routes */}
        {publicRoutes.map(({ path, element }: RouteDetails) => (
          <Route
            key={path}
            path={path}
            element={element}
          />
        ))}
      </Route>
    </Routes>
  );
}

function AuthOnlyRoute({
  authStatus,
  redirectTo = '/sign-in',
}: {
  authStatus: AuthStatus;
  redirectTo?: string;
}): JSX.Element {
  const { postAuthNavigate, setPostAuthNavigate } = useHistory();
  const { pathname, search } = useLocation();

  useEffect(() => {
    authStatus === 'unauthenticated' && setPostAuthNavigate(pathname + search);

    if (authStatus === 'authenticated' && pathname + search === postAuthNavigate) {
      setPostAuthNavigate(null);
    }
  }, [authStatus, pathname, search, postAuthNavigate, setPostAuthNavigate]);

  if (authStatus === 'loading') {
    return <LoadingSkeleton />;
  }

  if (authStatus === 'authenticated') {
    return <Outlet />;
  }

  return (
    <Navigate
      to={redirectTo}
      replace
    />
  );
}

function NonAuthOnlyRoute({
  authStatus,
  redirectTo = '/account',
}: {
  authStatus: AuthStatus;
  redirectTo?: string;
}): JSX.Element {
  const { postAuthNavigate } = useHistory();

  if (authStatus === 'loading') {
    return <LoadingSkeleton />;
  }

  if (authStatus === 'unauthenticated') {
    return <Outlet />;
  }

  if (postAuthNavigate) {
    return <Navigate to={postAuthNavigate} />;
  }

  return (
    <Navigate
      to={redirectTo}
      replace
    />
  );
}
