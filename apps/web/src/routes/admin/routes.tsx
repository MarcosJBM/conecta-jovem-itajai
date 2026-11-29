import { Navigate, useRoutes } from 'react-router';
import { adminHomeRoute } from './home';

export function AdminRoutes(props: Parameters<typeof adminHomeRoute>[0]) {
  return useRoutes([
    adminHomeRoute(props),
    { path: '*', element: <Navigate to="/inicio" replace /> },
  ]);
}
