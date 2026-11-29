import { Pencil } from 'lucide-react';
import { useRef, useState } from 'react';
import { api, ApiError } from '../api';
import { ProfileAvatar } from './profile-avatar';
import { Alert, AlertDescription } from './ui/alert';
import { Button } from './ui/button';

const types = ['image/jpeg', 'image/png', 'image/webp'];
const path = '/profile/avatar';

export function ProfileAvatarEditor({
  name,
  company = false,
  expired,
}: {
  name: string;
  company?: boolean;
  expired: () => void;
}) {
  const input = useRef<HTMLInputElement>(null);
  const [version, setVersion] = useState(0);
  const [hasImage, setHasImage] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const label = company ? 'logo' : 'foto do perfil';

  async function save(file?: File) {
    if (saving) return;
    setError('');
    setNotice('');
    if (file && (!types.includes(file.type) || file.size > 2_000_000)) {
      setError('Selecione uma imagem JPEG, PNG ou WebP de até 2 MB.');
      return;
    }
    setSaving(true);
    try {
      await api(path, file ? 'PUT' : 'DELETE', file);
      setHasImage(Boolean(file));
      setVersion((current) => current + 1);
      setNotice(file ? 'Imagem salva.' : 'Imagem removida.');
    } catch (error) {
      if (error instanceof ApiError && error.status === 401) expired();
      else
        setError(
          error instanceof Error
            ? error.message
            : 'Não foi possível salvar a imagem.',
        );
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="space-y-2">
      <div className="flex flex-wrap items-center gap-3">
        <div className="group relative">
          <ProfileAvatar
            name={name}
            src={`/api${path}?v=${version}`}
            className="size-24 border text-2xl"
            onImageState={setHasImage}
          />
          <Button
            type="button"
            size="icon-sm"
            className="absolute -right-1 -bottom-1 rounded-full pointer-fine:opacity-0 group-hover:opacity-100 focus-visible:opacity-100"
            aria-label={`Editar ${label}`}
            disabled={saving}
            onClick={() => input.current?.click()}
          >
            <Pencil aria-hidden="true" />
          </Button>
          <input
            ref={input}
            type="file"
            hidden
            accept={types.join(',')}
            onChange={(event) => {
              const file = event.currentTarget.files?.[0];
              event.currentTarget.value = '';
              if (file) void save(file);
            }}
          />
        </div>
        {hasImage && (
          <Button
            type="button"
            variant="ghost"
            size="sm"
            disabled={saving}
            onClick={() => void save()}
          >
            Remover {label}
          </Button>
        )}
      </div>
      {saving && (
        <p role="status" className="text-sm">
          Salvando imagem…
        </p>
      )}
      {notice && (
        <p role="status" className="text-sm">
          {notice}
        </p>
      )}
      {error && (
        <Alert variant="destructive">
          <AlertDescription>{error}</AlertDescription>
        </Alert>
      )}
    </div>
  );
}
