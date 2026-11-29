import { Link } from 'react-router';
import { Card } from '@/components/ui/card';

export const registrationRoute = {
  path: '/cadastro',
  element: (
    <Card className="p-6">
      <h2>Como você quer participar?</h2>
      <div className="my-7 grid grid-cols-1 gap-5 sm:grid-cols-2 [&_a]:rounded-xl [&_a]:border [&_a]:p-6 [&_a]:text-xl [&_a]:font-bold [&_a]:transition-colors [&_a:hover]:bg-accent [&_span]:mt-3 [&_span]:block [&_span]:text-sm [&_span]:font-normal">
        <Link to="/cadastro/jovem">
          Sou jovem <span>Encontre novas oportunidades →</span>
        </Link>
        <Link to="/cadastro/empresa">
          Sou empresa <span>Conecte-se a novos talentos →</span>
        </Link>
      </div>
      <p>
        Já tem conta? <Link to="/login">Entrar</Link>
      </p>
    </Card>
  ),
};
