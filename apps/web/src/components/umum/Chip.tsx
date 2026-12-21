import type { ButtonHTMLAttributes } from 'react';

export interface PropsChip extends ButtonHTMLAttributes<HTMLButtonElement> {
  aktif?: boolean;
}

/** Chip pil 36 px dengan area sentuh 44 px (DESIGN 5). */
export function Chip({ aktif, className, type = 'button', ...rest }: PropsChip) {
  return (
    <button
      type={type}
      className={['chip', aktif && 'chip-aktif', className].filter(Boolean).join(' ')}
      aria-pressed={aktif}
      {...rest}
    />
  );
}
