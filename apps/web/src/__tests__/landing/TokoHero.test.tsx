import { DEMO_PARSE, hitungTotalDariTeks } from '@bantuin/shared';
import { render, screen } from '@testing-library/react';
import { Triangle, Vector3 } from 'three';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { sanggup3D } from '../../components/landing/toko/pasang.js';
import { Rakit } from '../../components/landing/toko/rakit.js';
import { TULISAN } from '../../components/landing/toko/tata.js';
import { TokoHero } from '../../components/landing/TokoHero.js';

afterEach(() => vi.unstubAllGlobals());

describe('warung di hero', () => {
  it('angka di papannya sama dengan contoh pertama di demo', () => {
    const [jual, beli] = DEMO_PARSE.respons.transaksi.map((t) => hitungTotalDariTeks(t)!.total);
    const satuan = jual! / DEMO_PARSE.respons.transaksi[0]!.jumlah!;
    expect(TULISAN.harga).toBe(`Rp${satuan.toLocaleString('id-ID')}`);
    expect(TULISAN.hargaGerobak).toBe(`${satuan / 1000} RIBU`);
    expect(TULISAN.untung).toBe((jual! - beli!).toLocaleString('id-ID'));
  });

  it('posternya punya keterangan dan ukuran, dan tetap dipakai bila browser tidak sanggup 3D', () => {
    vi.stubGlobal('requestIdleCallback', (f: () => void) => void f());
    vi.stubGlobal('cancelIdleCallback', () => {});
    const { container, unmount } = render(<TokoHero />);
    const poster = screen.getByRole('img', { name: /^Warung Bu Rina di Jalan Cilin/ });
    expect(poster).toHaveAttribute('fetchpriority', 'high');
    expect(Number(poster.getAttribute('width')) / Number(poster.getAttribute('height'))).toBe(1.2);
    expect(poster.getAttribute('srcset')).toMatch(/800w, .*1440w$/);
    expect(container.querySelector('canvas')).toBeNull();
    expect(screen.queryByRole('button')).not.toBeInTheDocument();
    unmount();
  });
});

describe('sanggup3D: 3D hanya diunduh bila perangkatnya kuat dan kuotanya boleh dipakai', () => {
  it.each([
    ['perangkat biasa', {}, true],
    ['memori 4 GB, jaringan 4G', { deviceMemory: 4, connection: { effectiveType: '4g' } }, true],
    ['memori 2 GB', { deviceMemory: 2 }, false],
    ['mode hemat data', { connection: { saveData: true } }, false],
    ['jaringan 2G', { connection: { effectiveType: 'slow-2g' } }, false],
  ])('%s', (_, perangkat, hasil) => {
    vi.stubGlobal('navigator', perangkat);
    // jsdom tidak punya kanvas pekerja.
    HTMLCanvasElement.prototype.transferControlToOffscreen = vi.fn();
    expect(sanggup3D()).toBe(hasil);
    Reflect.deleteProperty(HTMLCanvasElement.prototype, 'transferControlToOffscreen');
    expect(sanggup3D()).toBe(false);
  });
});

describe('Rakit', () => {
  // Segitiga yang terbalik tidak digambar WebGL, dan hanya terlihat sebagai lubang di bangunan.
  it.each([
    ['kotak', (r: Rakit) => r.kotak([1, 2, 3], [1, 0.6, 0.4], '#fff', 0.05)],
    ['lempeng', (r: Rakit) => r.lempeng([0, 0, 0], [3, 2, 0.3], '#fff', 0.3, 0.8)],
    [
      'bubut',
      (r: Rakit) =>
        r.bubut(
          [1, 1, 0],
          [
            [0, 0],
            [0.5, 0],
            [0.4, 1],
            [0, 1.1],
          ],
          '#fff',
        ),
    ],
    ['bola', (r: Rakit) => r.bola([0, 0, 1], [0.5, 0.5, 0.4], '#fff')],
  ] as const)('%s: semua segitiga menghadap ke luar', (_, buat) => {
    const r = new Rakit();
    buat(r);
    const geometri = r.jadi().geometry.toNonIndexed();
    geometri.computeBoundingBox();
    const pusat = geometri.boundingBox!.getCenter(new Vector3());
    const titik = geometri.attributes.position!;
    expect(titik.count).toBeGreaterThan(0);
    const muka = new Triangle();
    const [arah, tengah] = [new Vector3(), new Vector3()];
    for (let i = 0; i < titik.count; i += 3) {
      muka.setFromAttributeAndIndices(titik, i, i + 1, i + 2);
      if (muka.getArea() < 1e-9) continue; // kutub bola, titiknya bertemu
      muka.getNormal(arah);
      expect(arah.dot(muka.getMidpoint(tengah).sub(pusat))).toBeGreaterThan(0);
    }
  });
});
