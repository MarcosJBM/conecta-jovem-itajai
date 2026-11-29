import { Navigate, useRoutes } from 'react-router';
import type { AuthUser } from '@/api';
import { companyRegistrationRoute } from '../company/register';
import { youthRegistrationRoute } from '../youth/register';
import { loginRoute } from './login';
import { registrationRoute } from './register';

export function PublicRoutes({
  loggedIn,
  registered,
}: {
  loggedIn: (user: AuthUser) => void;
  registered: (message: string) => void;
}) {
  return useRoutes([
    loginRoute(loggedIn),
    registrationRoute,
    youthRegistrationRoute(registered),
    companyRegistrationRoute(registered),
    { path: '*', element: <Navigate to="/login" replace /> },
  ]);
}
