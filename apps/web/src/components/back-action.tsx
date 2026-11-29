import { ArrowLeft } from 'lucide-react';
import { Link } from 'react-router';
import { Button } from './ui/button';

type BackActionProps = {
  label: string;
} & (
  { to: string; onClick?: () => void } | { to?: never; onClick: () => void }
);

export function BackAction({ label, to, onClick }: BackActionProps) {
  const content = (
    <>
      <ArrowLeft aria-hidden="true" />
      {label}
    </>
  );

  return to ? (
    <Button asChild variant="outline">
      <Link to={to} onClick={onClick}>
        {content}
      </Link>
    </Button>
  ) : (
    <Button type="button" variant="outline" onClick={onClick}>
      {content}
    </Button>
  );
}
