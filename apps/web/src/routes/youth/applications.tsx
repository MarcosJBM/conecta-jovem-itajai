import { YouthApplications } from '@/components/youth-applications';

export function youthApplicationsRoute(expired: () => void) {
  return {
    path: '/candidaturas',
    element: <YouthApplications expired={expired} />,
  };
}
