import { useCallback, useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router';
import { api, ApiError, type AuthUser } from './api';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { AdminRoutes } from './routes/admin/routes';
import { DashboardRoutes } from './routes/dashboard-routes';
import { PublicRoutes } from './routes/public/routes';

export default function App() {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [loading, setLoading] = useState(true);
  const [sessionError, setSessionError] = useState('');
  const navigate = useNavigate();
  const [notice, setNotice] = useState('');
  const [loggingOut, setLoggingOut] = useState(false);
  const [retry, setRetry] = useState(0);

  const expired = useCallback(() => {
    setUser(null);
    setNotice('Sua sessão expirou. Entre novamente.');
  }, []);

  useEffect(() => {
    let active = true;
    api('/auth/me')
      .then((data) => {
        if (active) {
          setUser(data.user);
          setSessionError('');
        }
      })
      .catch((error) => {
        if (!active) return;
        if (error instanceof ApiError && error.status === 401) {
          setUser(null);
          setSessionError('');
        } else
          setSessionError(
            'Não foi possível verificar sua sessão. Confira sua conexão.',
          );
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [retry]);

  async function logout() {
    setLoggingOut(true);
    try {
      await api('/auth/logout', 'POST');
      setUser(null);
      setNotice('');
      navigate('/login', { replace: true });
    } catch {
      setNotice('Não foi possível sair. Tente novamente.');
    } finally {
      setLoggingOut(false);
    }
  }

  const noticeBanner = notice && (
    <Alert role="status" className="mb-6 bg-secondary">
      <AlertDescription>{notice}</AlertDescription>
    </Alert>
  );

  if (!loading && !sessionError && user && user.role !== 'ADMIN') {
    return (
      <DashboardRoutes
        role={user.role}
        email={user.email}
        logout={logout}
        loggingOut={loggingOut}
        notice={noticeBanner}
        expired={expired}
      />
    );
  }

  return (
    <main className="mx-auto max-w-[920px] px-6 py-9">
      <Link
        className="inline-block text-2xl font-bold tracking-tight [&_span]:text-primary [&_small]:ml-2 [&_small]:text-[10px] [&_small]:tracking-[2px]"
        to={user ? '/inicio' : '/login'}
      >
        conecta<span>jovem</span> <small>ITAJAÍ</small>
      </Link>
      <header className="max-w-[650px] pt-9 pb-7 sm:pt-14 [&_h1]:my-4 [&_h1]:text-3xl [&_h1]:leading-tight [&_h1]:font-bold [&_h1]:tracking-tight sm:[&_h1]:text-5xl [&_p:last-child]:max-w-[550px] [&_p:last-child]:leading-7 [&_p:last-child]:text-muted-foreground">
        <p className="text-xs font-bold tracking-[2px] text-primary">
          CONECTA JOVEM ITAJAÍ
        </p>
        <h1>
          {user ? 'Bem-vindo à plataforma.' : 'Seu próximo passo começa aqui.'}
        </h1>
        <p>Conectando jovens e empresas a novas oportunidades.</p>
      </header>
      {noticeBanner}
      {loading ? (
        <Card className="p-6" role="status">
          Verificando sessão…
        </Card>
      ) : sessionError ? (
        <Card className="p-6" role="alert">
          <p>{sessionError}</p>
          <Button
            onClick={() => {
              setLoading(true);
              setRetry(retry + 1);
            }}
          >
            Tentar novamente
          </Button>
        </Card>
      ) : user ? (
        <AdminRoutes
          email={user.email}
          loggingOut={loggingOut}
          logout={logout}
          expired={expired}
        />
      ) : (
        <PublicRoutes
          loggedIn={(account) => {
            setUser(account);
            setNotice('');
            navigate(account.role === 'ADMIN' ? '/inicio' : '/perfil', {
              replace: true,
            });
          }}
          registered={(message) => {
            setNotice(message);
            navigate('/login');
          }}
        />
      )}

      <footer className="pt-8 pb-2 text-center text-xs text-muted-foreground">
        Conecta Jovem Itajaí · Aproximando empresas e oportunidades
      </footer>
    </main>
  );
}
