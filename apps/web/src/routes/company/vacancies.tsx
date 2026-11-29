import { CompanyDashboard } from '@/components/company-dashboard';
import { createCompanyVacancyRoute } from './create-vacancy';
import { editCompanyVacancyRoute } from './edit-vacancy';
import { companyVacancyDetailsRoute } from './vacancy-details';

export function companyVacanciesRoute(expired: () => void) {
  return {
    path: '/minhas-vagas',
    element: <CompanyDashboard expired={expired} vacancies />,
    // These screens share the vacancy dashboard and its navigation state.
    children: [
      companyVacancyDetailsRoute,
      editCompanyVacancyRoute,
      createCompanyVacancyRoute,
    ],
  };
}
