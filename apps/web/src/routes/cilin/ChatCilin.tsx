import { Cilin } from '../../components/cilin/Cilin.js';
import { ChatUmum } from '../../components/cilin/ChatUmum.js';
import { KepalaModul } from '../../components/umum/KepalaModul.js';

/** Chat umum Cilin (DESIGN 8.8): satu halaman penuh, chat mengisi tinggi layar. */
export function ChatCilin() {
  return (
    <div className="halaman-cilin">
      <KepalaModul
        ikon={<Cilin ekspresi="senang" dekoratif />}
        judul="Chat Cilin"
        lede="Teman usaha Kakak"
        ringkas
      />
      <ChatUmum />
    </div>
  );
}
