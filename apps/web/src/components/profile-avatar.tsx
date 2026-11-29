import { useState } from 'react';
import { cn } from '@/lib/utils';

export function ProfileAvatar({
  name,
  src,
  className,
}: {
  name: string;
  src?: string;
  className?: string;
}) {
  const [failedSource, setFailedSource] = useState<string>();
  const initials = name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((word) => word[0])
    .join('')
    .toLocaleUpperCase('pt-BR');
  return (
    <span
      aria-hidden="true"
      className={cn(
        'grid size-10 shrink-0 place-items-center overflow-hidden rounded-full bg-secondary font-semibold text-primary',
        className,
      )}
    >
      {src && failedSource !== src ? (
        <img
          src={src}
          alt=""
          className="size-full object-cover"
          onError={() => setFailedSource(src)}
        />
      ) : (
        initials || '—'
      )}
    </span>
  );
}
