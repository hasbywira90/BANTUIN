import { cekinTerakhir } from '../../db/profil.js';
import { tungguSebentar } from '../../lib/tunggu.js';

/** `null` berarti belum pernah cek. Galat baca diserahkan ke langganan di layar. */
export const bacaTerakhir = async () => (await cekinTerakhir()) ?? null;

// Dibaca saat kode Cekin diunduh, supaya tampilan pertama langsung berisi hasilnya.
export const muatCekin = () => tungguSebentar(bacaTerakhir().catch(() => undefined));
