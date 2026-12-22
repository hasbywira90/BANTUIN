import { Cilin } from '../../components/cilin/Cilin.js';
import { ChatUmum } from '../../components/cilin/ChatUmum.js';
import { KepalaModul } from '../../components/umum/KepalaModul.js';

/** Chat umum Cilin (DESIGN 8.8): satu halaman penuh, chat mengisi tinggi layar. */
export function ChatCilin() {
  return (
    <div className="halaman-cilin">
      <KepalaModul
        ikon={<Cilin ekspresi="senang" dekoratif />}
        eyebrow="Cilin · teman usaha"
        judul="Chat Cilin,"
        tekan="tanya apa saja."
        lede="Soal catatan, konten promosi, kondisi usaha, atau berkas. Angka tetap dihitung aplikasi."
        ringkas
      />
      <ChatUmum />
    </div>
  );
}
