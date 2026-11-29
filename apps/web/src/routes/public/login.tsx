import { Link } from 'react-router';
import { api, type AuthUser } from '@/api';
import { DataForm } from '@/components/data-form';
import { credentials } from '@/forms';

export function loginRoute(loggedIn: (user: AuthUser) => void) {
  return {
    path: '/login',
    element: (
      <>
        <DataForm
          key="login"
          title="Entrar na plataforma"
          fields={credentials}
          login
          action="Entrar"
          onSubmit={async (data) => {
            const result = await api('/auth/login', 'POST', data);
            loggedIn(result.user);
          }}
        />
        <p className="p-3 text-center [&_a]:underline [&_a]:underline-offset-4">
          Ainda não tem conta? <Link to="/cadastro">Criar conta</Link>
        </p>
      </>
    ),
  };
}
