import { CompanyDashboard } from '@/components/company-dashboard';

export function companyProfileRoute(expired: () => void) {
  return { path: '/perfil', element: <CompanyDashboard expired={expired} /> };
}
