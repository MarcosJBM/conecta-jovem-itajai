import { useRef } from 'react';
import { Link } from 'react-router';
import { useForm } from 'react-hook-form';
import { api, ApiError } from '../api';
import { Alert, AlertDescription } from './ui/alert';
import { Button } from './ui/button';

export function YouthJobApplication({
  id,
  applied,
  expired,
  completed,
  compact = false,
}: {
  id: string;
  applied: boolean;
  expired: () => void;
  completed: () => void;
  compact?: boolean;
}) {
  const {
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm();
  const lock = useRef(false);
  async function apply() {
    if (lock.current || applied) return;
    lock.current = true;
    try {
      await api(`/jobs/${id}/applications`, 'POST');
      completed();
    } catch (error) {
      if (error instanceof ApiError && error.status === 401) expired();
      else
        setError('root.server', {
          type:
            error instanceof ApiError && error.status === 400
              ? 'incomplete'
              : 'server',
          message:
            error instanceof Error
              ? error.message
              : 'Não foi possível enviar a candidatura.',
        });
    } finally {
      lock.current = false;
    }
  }
  if (applied)
    return (
      <p role="status" className="font-semibold">
        Candidatura enviada.
      </p>
    );
  return (
    <form onSubmit={handleSubmit(apply)} className="space-y-2 border-t pt-3">
      <p className="text-sm text-muted-foreground">
        A candidatura envia uma cópia do currículo salvo no seu perfil.
      </p>
      {errors.root?.server && (
        <Alert variant="destructive">
          <AlertDescription>
            <p>{errors.root.server.message}</p>
            {errors.root.server.type === 'incomplete' && (
              <Link className="underline" to="/perfil">
                Ir para Meu currículo
              </Link>
            )}
          </AlertDescription>
        </Alert>
      )}
      <Button type="submit" disabled={isSubmitting}>
        {isSubmitting
          ? 'Enviando…'
          : compact
            ? 'Candidatar-se'
            : 'Enviar candidatura'}
      </Button>
    </form>
  );
}
