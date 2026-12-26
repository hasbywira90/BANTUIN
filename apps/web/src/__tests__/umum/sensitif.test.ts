import { describe, expect, it } from 'vitest';
import { adaDataSensitif } from '../../lib/sensitif.js';

describe('adaDataSensitif', () => {
  it.each(['transfer ke rekening 1234567890', 'NIK 3201 2345 6789 0001', 'pin atm 123456'])(
    'menandai "%s"',
    (t) => expect(adaDataSensitif(t)).toBe(true),
  );

  it.each(['jual 20 es teh 5 ribuan', 'beli gula 30.000', 'omzet 1.250.000 minggu ini'])(
    'tidak menandai transaksi biasa "%s"',
    (t) => expect(adaDataSensitif(t)).toBe(false),
  );
});
