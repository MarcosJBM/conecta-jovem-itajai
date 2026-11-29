import type { ComponentProps } from 'react';
import { Navigate, useRoutes } from 'react-router';
import { DashboardLayout } from '@/components/dashboard-layout';
import { companyProfileRoute } from './company/profile';
import { companyVacanciesRoute } from './company/vacancies';
import { youthApplicationsRoute } from './youth/applications';
import { youthProfileRoute } from './youth/profile';
import { youthVacanciesRoute } from './youth/vacancies';

export function DashboardRoutes(
  layout: ComponentProps<typeof DashboardLayout>,
) {
  const { expired, role } = layout;
  return useRoutes([
    {
      element: <DashboardLayout {...layout} />,
      children:
        role === 'YOUTH'
          ? [
              youthProfileRoute(expired),
              youthVacanciesRoute(expired),
              youthApplicationsRoute(expired),
            ]
          : [companyProfileRoute(expired), companyVacanciesRoute(expired)],
    },
    { path: '*', element: <Navigate to="/perfil" replace /> },
  ]);
}
