import { Bell } from 'lucide-react';
import { Popover } from 'radix-ui';
import { useEffect, useState } from 'react';
import { api, ApiError } from '../api';
import { ApplicationStatusChip } from './application-status-chip';
import { Pagination } from './pagination';
import { Alert, AlertDescription } from './ui/alert';
import { Button } from './ui/button';

const path = '/applications/me/notifications';
const dateFormat = new Intl.DateTimeFormat('pt-BR', {
  dateStyle: 'short',
  timeStyle: 'short',
  timeZone: 'America/Sao_Paulo',
});
type Notifications = {
  unread: number;
  totalPages: number;
  items: {
    id: string;
    jobTitle: string;
    newStatus: 'APPROVED' | 'REJECTED';
    changedAt: string;
    readAt: string | null;
  }[];
};

export function NotificationBell({ expired }: { expired: () => void }) {
  const [page, setPage] = useState(1);
  const [result, setResult] = useState<Notifications | null>(null);
  const [version, setVersion] = useState(0);
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);
  const refresh = () => setVersion((value) => value + 1);

  useEffect(() => {
    const update = () => setVersion((value) => value + 1);
    const timer = window.setInterval(update, 30_000);
    window.addEventListener('focus', update);
    return () => {
      window.clearInterval(timer);
      window.removeEventListener('focus', update);
    };
  }, []);

  useEffect(() => {
    let active = true;
    api(`${path}?page=${page}&pageSize=10`)
      .then((data: Notifications) => {
        if (active) {
          setResult(data);
          setError('');
        }
      })
      .catch((error: unknown) => {
        if (!active) return;
        if (error instanceof ApiError && error.status === 401) expired();
        else setError('Não foi possível consultar as notificações.');
      });
    return () => {
      active = false;
    };
  }, [expired, page, version]);

  async function markRead(id?: string) {
    setSaving(true);
    try {
      await api(path, 'PATCH', id ? { id } : {});
      setResult(
        (current) =>
          current && {
            ...current,
            unread: id ? Math.max(0, current.unread - 1) : 0,
            items: current.items.map((item) =>
              !item.readAt && (!id || item.id === id)
                ? { ...item, readAt: new Date().toISOString() }
                : item,
            ),
          },
      );
      refresh();
    } catch (error) {
      if (error instanceof ApiError && error.status === 401) expired();
      else setError('Não foi possível marcar a notificação como lida.');
    } finally {
      setSaving(false);
    }
  }

  const unread = result?.unread ?? 0;
  return (
    <Popover.Root
      onOpenChange={(open) => {
        if (open) refresh();
      }}
    >
      <Popover.Trigger asChild>
        <Button
          type="button"
          variant="outline"
          size="icon"
          className="relative"
          aria-label={
            unread ? `Notificações (${unread} não lidas)` : 'Notificações'
          }
        >
          <Bell aria-hidden="true" />
          {unread > 0 && (
            <span
              aria-hidden="true"
              className="absolute -top-1 -right-1 grid min-h-5 min-w-5 place-items-center rounded-full bg-red-700 px-1 text-[10px] font-bold text-white"
            >
              {unread}
            </span>
          )}
        </Button>
      </Popover.Trigger>
      <Popover.Portal>
        <Popover.Content
          align="end"
          sideOffset={8}
          aria-label="Notificações"
          className="z-20 max-h-[70dvh] w-96 max-w-[calc(100vw-2rem)] space-y-3 overflow-y-auto rounded-xl border bg-card p-4 shadow-lg"
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-lg font-semibold">Notificações</h2>
            {unread > 0 && (
              <Button
                type="button"
                variant="ghost"
                size="sm"
                disabled={saving}
                onClick={() => void markRead()}
              >
                Marcar todas como lidas
              </Button>
            )}
          </div>
          {error && (
            <Alert variant="destructive">
              <AlertDescription>{error}</AlertDescription>
            </Alert>
          )}
          {!error && !result && <p role="status">Carregando notificações…</p>}
          {result &&
            (result.items.length ? (
              <ul className="space-y-2">
                {result.items.map((item) => (
                  <li
                    key={item.id}
                    className="space-y-2 rounded-md border p-3 wrap-anywhere"
                  >
                    <p className="font-medium">{item.jobTitle}</p>
                    <ApplicationStatusChip status={item.newStatus} />
                    <p className="text-sm text-muted-foreground">
                      <time dateTime={item.changedAt}>
                        {dateFormat.format(new Date(item.changedAt))}
                      </time>
                    </p>
                    {!item.readAt && (
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        disabled={saving}
                        aria-label={`Marcar notificação de ${item.jobTitle} como lida`}
                        onClick={() => void markRead(item.id)}
                      >
                        Marcar como lida
                      </Button>
                    )}
                  </li>
                ))}
              </ul>
            ) : (
              <p>Nenhuma notificação.</p>
            ))}
          {result && result.totalPages > 1 && (
            <Pagination
              page={page}
              totalPages={result.totalPages}
              loading={saving}
              change={setPage}
            />
          )}
        </Popover.Content>
      </Popover.Portal>
    </Popover.Root>
  );
}
