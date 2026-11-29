import { api } from '@/api';
import { BackAction } from '@/components/back-action';
import { DataForm } from '@/components/data-form';
import { companyFields, credentials } from '@/forms';

export function companyRegistrationRoute(
  registered: (message: string) => void,
) {
  async function registerCompany(data: Record<string, string>) {
    await api('/companies', 'POST', data);
    registered(
      'Conta criada! O cadastro da empresa está em validação. Entre para acompanhar a situação.',
    );
  }

  return {
    path: '/cadastro/empresa',
    element: (
      <>
        <div className="mb-4">
          <BackAction
            label="Voltar à escolha do tipo de conta"
            to="/cadastro"
          />
        </div>
        <DataForm
          key="company"
          title="Cadastro da empresa"
          fields={[...companyFields, ...credentials]}
          action="Criar conta da empresa"
          onSubmit={registerCompany}
        />
      </>
    ),
  };
}
