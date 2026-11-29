import { ResumeDashboard } from '@/components/resume-dashboard';

export function youthProfileRoute(expired: () => void) {
  return { path: '/perfil', element: <ResumeDashboard expired={expired} /> };
}
