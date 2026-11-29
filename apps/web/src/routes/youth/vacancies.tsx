import { YouthJobsSearch } from '@/components/youth-jobs-search';
import { youthVacancyDetailsRoute } from './vacancy-details';

export function youthVacanciesRoute(expired: () => void) {
  return {
    path: '/vagas',
    element: <YouthJobsSearch expired={expired} />,
    // The search owns the details view so returning preserves the result state.
    children: [youthVacancyDetailsRoute],
  };
}
