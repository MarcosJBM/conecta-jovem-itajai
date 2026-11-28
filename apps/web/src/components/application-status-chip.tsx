import {
  applicationStatusLabels,
  type ApplicationStatus,
} from '../lib/application-status';

const colors: Record<ApplicationStatus, string> = {
  RECEIVED: 'bg-slate-100 text-slate-800',
  IN_REVIEW: 'bg-amber-100 text-amber-900',
  APPROVED: 'bg-green-100 text-green-900',
  REJECTED: 'bg-red-100 text-red-900',
};

export function ApplicationStatusChip({
  status,
}: {
  status: ApplicationStatus;
}) {
  return (
    <span
      className={`inline-flex rounded-full px-2.5 py-0.5 text-sm font-bold ${colors[status]}`}
    >
      {applicationStatusLabels[status]}
    </span>
  );
}
