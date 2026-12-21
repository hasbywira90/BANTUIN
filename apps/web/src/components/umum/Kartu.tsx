import type { HTMLAttributes } from 'react';

export function Kartu({ className, ...rest }: HTMLAttributes<HTMLDivElement>) {
  return <div className={['kartu', className].filter(Boolean).join(' ')} {...rest} />;
}
