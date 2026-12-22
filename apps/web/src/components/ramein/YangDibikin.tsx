import { CalendarDotsIcon as CalendarDots } from '@phosphor-icons/react/dist/csr/CalendarDots';
import { ChatsCircleIcon as ChatsCircle } from '@phosphor-icons/react/dist/csr/ChatsCircle';
import { ShieldCheckIcon as ShieldCheck } from '@phosphor-icons/react/dist/csr/ShieldCheck';
import { TextAlignLeftIcon as TextAlignLeft } from '@phosphor-icons/react/dist/csr/TextAlignLeft';
import { WhatsappLogoIcon as WhatsappLogo } from '@phosphor-icons/react/dist/csr/WhatsappLogo';
import { Kartu } from '../umum/Kartu.js';

const ISI = [
  { Ikon: TextAlignLeft, judul: 'Deskripsi produk', isi: 'Siap ditempel di marketplace.' },
  { Ikon: ChatsCircle, judul: '3 caption', isi: 'Gaya santai, promo, dan bercerita.' },
  { Ikon: WhatsappLogo, judul: 'Pesan WhatsApp', isi: 'Buat status atau kirim ke pelanggan.' },
  { Ikon: CalendarDots, judul: 'Kalender 7 hari', isi: 'Ide posting dan kalimat pembuka.' },
  { Ikon: ShieldCheck, judul: 'Harga dicek', isi: 'Angka harga dan promo diperiksa kode.' },
] as const;

/** Kolom samping Ramein: apa saja yang dihasilkan, supaya pengguna baru tahu yang didapat. */
export function YangDibikin() {
  return (
    <Kartu className="tumpuk yang-dibikin warna-ramein">
      <p className="label-mono">YANG CILIN BIKINKAN</p>
      <ul className="tumpuk">
        {ISI.map(({ Ikon, judul, isi }) => (
          <li key={judul} className="kartu-aksi-kepala">
            <span className="ikon-bulat" aria-hidden="true">
              <Ikon size={20} weight="duotone" />
            </span>
            <span className="tumpuk-rapat">
              <strong>{judul}</strong>
              <span className="teks-kecil teks-muted">{isi}</span>
            </span>
          </li>
        ))}
      </ul>
    </Kartu>
  );
}
