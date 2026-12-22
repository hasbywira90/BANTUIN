import { alasanSemuaArea, nilaiCekin, URUTAN_AREA } from '@bantuin/shared';
import { useState } from 'react';
import { LABEL_AREA, LABEL_STATUS, NADA_STATUS } from '../../../lib/label.js';
import { GelembungChat } from '../../cilin/GelembungChat.js';
import { Chip } from '../../umum/Chip.js';
import { LencanaStatus } from '../../umum/LencanaStatus.js';
import { Tombol } from '../../umum/Tombol.js';
import { PERTANYAAN_DEMO, susunJawaban } from './data.js';
import { KerangkaTab } from './KerangkaTab.js';

/** Tab Cekin: 3 pertanyaan pilihan cepat → Kartu Kondisi dari mesin aturan asli (nilaiCekin). */
export function TabCekin() {
  const [pilihan, setPilihan] = useState<number[]>([]);
  const langkah = pilihan.length;
  const jawaban = susunJawaban(pilihan);
  const hasil = jawaban ? nilaiCekin(jawaban) : null;
  const alasan = jawaban ? alasanSemuaArea(jawaban) : null;

  return (
    <KerangkaTab
      chat={
        <>
          {PERTANYAAN_DEMO.slice(0, Math.min(langkah + 1, PERTANYAAN_DEMO.length)).map((q, i) => (
            <div key={q.kunci} className="tumpuk">
              <GelembungChat peran="cilin">{q.teks}</GelembungChat>
              {i < langkah && (
                <GelembungChat peran="pengguna">{q.pilihan[pilihan[i]!]!.label}</GelembungChat>
              )}
            </div>
          ))}
          {hasil && (
            <GelembungChat peran="cilin" ekspresi="berhasil">
              Ini kondisi usahamu, Kak. Mulai dari yang paling perlu dulu ya.
            </GelembungChat>
          )}
        </>
      }
      chip={
        hasil ? (
          <Tombol ukuran="sm" varian="garis" onClick={() => setPilihan([])}>
            Ulangi
          </Tombol>
        ) : (
          PERTANYAAN_DEMO[langkah]!.pilihan.map((p, i) => (
            <Chip key={p.label} onClick={() => setPilihan((s) => [...s, i])}>
              {p.label}
            </Chip>
          ))
        )
      }
      hasil={
        <div className="tumpuk">
          <p className="label-mono">KARTU KONDISI USAHA</p>
          {hasil && alasan ? (
            <ul className="tumpuk-rapat demo-kondisi" aria-label="Kondisi usaha per area">
              {URUTAN_AREA.map((a) => (
                <li key={a} className="kartu">
                  <span className="baris demo-kondisi-baris">
                    <strong>{LABEL_AREA[a]}</strong>
                    <LencanaStatus nada={NADA_STATUS[hasil.status[a]]}>
                      {LABEL_STATUS[hasil.status[a]]}
                    </LencanaStatus>
                  </span>
                  <span className="teks-kecil teks-muted">{alasan[a]}</span>
                </li>
              ))}
            </ul>
          ) : (
            <p className="teks-muted">
              Jawab {PERTANYAAN_DEMO.length} pertanyaan untuk melihat kartunya.
            </p>
          )}
          <p className="teks-kecil teks-muted">Status dihitung aturan, bukan ditebak AI.</p>
        </div>
      }
    />
  );
}
