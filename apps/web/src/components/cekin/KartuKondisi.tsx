import { URUTAN_AREA, type Area, type StatusArea } from '@bantuin/shared';
import { Link } from 'react-router';
import { LABEL_AREA, LABEL_STATUS, NADA_STATUS, RUTE_AREA } from '../../lib/label.js';
import { LencanaStatus } from '../umum/LencanaStatus.js';

/** Kartu Kondisi Usaha (PRD CEK-03): 4 area, lencana status, satu kalimat alasan, ketuk ke modul. */
export function KartuKondisi({
  status,
  alasan,
}: {
  status: Readonly<Record<Area, StatusArea>>;
  alasan: Readonly<Record<Area, string>>;
}) {
  return (
    <ul className="kartu-kondisi" aria-label="Kondisi usaha per area">
      {URUTAN_AREA.map((area) => (
        <li key={area}>
          <Link
            className={`kartu area area-${area}`}
            to={RUTE_AREA[area]}
            data-testid={`area-${area}`}
          >
            <span className="area-judul">{LABEL_AREA[area]}</span>
            <LencanaStatus nada={NADA_STATUS[status[area]]}>
              {LABEL_STATUS[status[area]]}
            </LencanaStatus>
            <span className="teks-kecil teks-muted">{alasan[area]}</span>
          </Link>
        </li>
      ))}
    </ul>
  );
}
