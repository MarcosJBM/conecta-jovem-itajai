import { AdminDashboard } from '@/components/admin-dashboard';
import { Button } from '@/components/ui/button';

export function adminHomeRoute({
  email,
  loggingOut,
  logout,
  expired,
}: {
  email: string;
  loggingOut: boolean;
  logout: () => void;
  expired: () => void;
}) {
  return {
    path: '/inicio',
    element: (
      <>
        <nav
          className="mb-6 flex items-start justify-between gap-4 sm:items-center [&_p]:mt-1 [&_p]:break-all"
          aria-label="Conta"
        >
          <div>
            <strong>Administrador</strong>
            <p>{email}</p>
          </div>
          <Button
            variant="outline"
            className="h-11"
            disabled={loggingOut}
            onClick={logout}
          >
            {loggingOut ? 'Saindo…' : 'Sair'}
          </Button>
        </nav>
        <AdminDashboard expired={expired} />
      </>
    ),
  };
}
