import { api, ApiError } from '@/api';
import { BackAction } from '@/components/back-action';
import { DataForm } from '@/components/data-form';
import { youthFields, credentials } from '@/forms';

export function youthRegistrationRoute(registered: (message: string) => void) {
  async function registerYouth(data: Record<string, string>) {
    const { email, password, acceptedTerms, ...profile } = data;
    try {
      await api('/users', 'POST', {
        email,
        password,
        role: 'YOUTH',
        acceptedTerms: acceptedTerms === 'on',
        youthProfile: profile,
      });
    } catch (error) {
      if (error instanceof ApiError)
        error.fields = Object.fromEntries(
          Object.entries(error.fields).map(([key, value]) => [
            key.replace(/^youthProfile\./, ''),
            value,
          ]),
        );
      throw error;
    }
    registered('Conta criada com sucesso. Entre para acessar a plataforma.');
  }

  return {
    path: '/cadastro/jovem',
    element: (
      <>
        <div className="mb-4">
          <BackAction
            label="Voltar à escolha do tipo de conta"
            to="/cadastro"
          />
        </div>
        <DataForm
          key="youth"
          title="Cadastro do jovem"
          fields={[...youthFields, ...credentials]}
          terms
          action="Criar conta"
          onSubmit={registerYouth}
        />
      </>
    ),
  };
}
