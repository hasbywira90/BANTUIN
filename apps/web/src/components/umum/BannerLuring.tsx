import { WifiSlashIcon as WifiSlash } from '@phosphor-icons/react/dist/csr/WifiSlash';
import { useDaring } from '../../hooks/useDaring.js';
import { TEKS } from '../../lib/teks.js';

export function BannerLuring() {
  const daring = useDaring();
  if (daring) return null;
  return (
    <div className="banner-luring" role="status">
      <WifiSlash size={20} weight="bold" aria-hidden="true" />
      <span>{TEKS.luring}</span>
    </div>
  );
}
