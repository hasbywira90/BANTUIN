import { KATEGORI_TRANSAKSI, type KategoriTransaksi } from '@bantuin/shared';
import { useId } from 'react';
import { rupiah } from '../../lib/format.js';
import { Chip } from '../umum/Chip.js';
import { KolomUang } from '../umum/KolomUang.js';
import { LABEL_KATEGORI, periksaDraf, totalDraf, type DrafTransaksi } from './draf.js';

export interface PropsFormTransaksi {
  draf: DrafTransaksi;
  onUbah: (d: DrafTransaksi) => void;
  /** Tampilkan galat (setelah pengguna mencoba menyimpan). */
  tampilGalat?: boolean;
  tampilTanggal?: boolean;
}

/** Kolom transaksi: tipe, barang, jumlah, harga, kategori, tanggal, pribadi. */
export function FormTransaksi({
  draf,
  onUbah,
  tampilGalat = false,
  tampilTanggal = false,
}: PropsFormTransaksi) {
  const id = useId();
  const galat = tampilGalat ? periksaDraf(draf) : {};
  const total = totalDraf(draf);
  const ubah = (sebagian: Partial<DrafTransaksi>) => onUbah({ ...draf, ...sebagian });

  return (
    <div className="tumpuk form-transaksi">
      <fieldset className="kolom">
        <legend className="label">Jenis</legend>
        <div className="baris">
          <Chip
            aktif={draf.tipe === 'masuk'}
            onClick={() => ubah({ tipe: 'masuk', kategori: 'penjualan' })}
          >
            Uang masuk
          </Chip>
          <Chip
            aktif={draf.tipe === 'keluar'}
            onClick={() =>
              ubah({
                tipe: 'keluar',
                kategori: draf.kategori === 'penjualan' ? 'bahan' : draf.kategori,
              })
            }
          >
            Uang keluar
          </Chip>
        </div>
      </fieldset>

      <div className="kolom">
        <label className="label" htmlFor={`${id}-item`}>
          Nama barang
        </label>
        <input
          id={`${id}-item`}
          value={draf.item}
          maxLength={80}
          onChange={(e) => ubah({ item: e.target.value })}
          aria-invalid={galat.item ? true : undefined}
          aria-describedby={galat.item ? `${id}-item-galat` : undefined}
        />
        {galat.item && (
          <p id={`${id}-item-galat`} className="galat-kolom">
            {galat.item}
          </p>
        )}
      </div>

      <div className="kolom">
        <label className="label" htmlFor={`${id}-jumlah`}>
          Jumlah
        </label>
        <input
          id={`${id}-jumlah`}
          type="number"
          inputMode="decimal"
          min="0"
          step="any"
          value={draf.jumlah ?? ''}
          onChange={(e) => ubah({ jumlah: e.target.value === '' ? null : Number(e.target.value) })}
          aria-invalid={galat.jumlah ? true : undefined}
          aria-describedby={galat.jumlah ? `${id}-jumlah-galat` : undefined}
        />
        {galat.jumlah && (
          <p id={`${id}-jumlah-galat`} className="galat-kolom">
            {galat.jumlah}
          </p>
        )}
      </div>

      <KolomUang
        label="Harga satuan"
        nilai={draf.hargaSatuan}
        onUbah={(n) =>
          ubah({ hargaSatuan: n, totalLangsung: n === null ? draf.totalLangsung : null })
        }
        keterangan="Kosongkan bila hanya tahu totalnya."
      />
      {draf.hargaSatuan === null ? (
        <KolomUang
          label="Total"
          nilai={draf.totalLangsung}
          onUbah={(n) => ubah({ totalLangsung: n })}
          galat={galat.harga}
        />
      ) : (
        <p className="baris">
          <span className="label">Total</span>
          <span className="uang">{total === null ? '-' : rupiah(total)}</span>
        </p>
      )}

      <div className="kolom">
        <label className="label" htmlFor={`${id}-kategori`}>
          Kategori
        </label>
        <select
          id={`${id}-kategori`}
          value={draf.kategori}
          onChange={(e) => ubah({ kategori: e.target.value as KategoriTransaksi })}
        >
          {KATEGORI_TRANSAKSI.map((k) => (
            <option key={k} value={k}>
              {LABEL_KATEGORI[k]}
            </option>
          ))}
        </select>
      </div>

      {tampilTanggal && (
        <div className="kolom">
          <label className="label" htmlFor={`${id}-tanggal`}>
            Tanggal
          </label>
          <input
            id={`${id}-tanggal`}
            type="date"
            value={draf.tanggal}
            required
            onChange={(e) => e.target.value && ubah({ tanggal: e.target.value })}
          />
        </div>
      )}

      <label className="centang">
        <input
          type="checkbox"
          checked={draf.pribadi}
          onChange={(e) => ubah({ pribadi: e.target.checked })}
        />
        Tandai sebagai uang pribadi
      </label>
    </div>
  );
}
