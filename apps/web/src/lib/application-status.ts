export const applicationStatusLabels = {
  RECEIVED: 'Recebida',
  IN_REVIEW: 'Em análise',
  APPROVED: 'Aprovada',
  REJECTED: 'Reprovada',
};

export type ApplicationStatus = keyof typeof applicationStatusLabels;
