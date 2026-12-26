import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';

const teksAngka = (s: string | null) => (s ?? '').replace(/\s/g, ' ');

test('demo ponsel menempatkan semua pilihan dan draf sebelum hasil', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 568 });
  await page.goto('/');
  const demo = page.locator('#demo');
  const panel = demo.getByRole('tabpanel');
  const periksa = async () => {
    // Satu bidikan untuk ketiganya: halaman bisa sedang bergulir ke pesan terbaru.
    const kotak = await panel.evaluate((p) => {
      const ukur = (s: string) => p.querySelector(s)!.getBoundingClientRect();
      return {
        tinggiChat: ukur('[role=log]').height,
        bawahPilihan: ukur('.demo-chip').bottom,
        atasHasil: ukur('aside').top,
      };
    });
    expect(kotak.tinggiChat).toBeGreaterThan(0);
    expect(kotak.bawahPilihan).toBeLessThanOrEqual(kotak.atasHasil + 1);
  };
  for (const nama of ['Cekin', 'Ramein', 'Siapin', 'Catetin']) {
    await demo.getByRole('tab', { name: nama }).tap();
    await expect(panel.getByRole('log')).toBeVisible();
    await periksa();
    await panel.locator('.demo-chip button').first().tap();
  }
  await expect(panel.getByRole('button', { name: 'Simpan 2 transaksi' })).toBeVisible();
  await periksa();
  await panel.getByRole('button', { name: 'Simpan 2 transaksi' }).tap();
  await expect(panel.getByTestId('demo-untung')).toHaveAttribute('data-nilai', '70000');
});

test('hero → Coba BANTUIN membuka /app dalam satu klik (LAN-03)', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('main').getByRole('link', { name: 'Coba BANTUIN' }).first().click();
  await expect(page).toHaveURL(/\/app$/);
});

test('hero → Lihat cara kerja membawa fokus ke bagian Cara kerja', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('link', { name: 'Lihat cara kerja' }).focus();
  await page.keyboard.press('Enter');
  await expect(
    page.getByRole('heading', { name: 'Satu obrolan, empat urusan beres.' }),
  ).toBeFocused();
  // Bagian berhenti tepat di bawah kepala setinggi 72 px.
  const atas = (await page.locator('#cara-kerja').boundingBox())!.y;
  expect(Math.abs(atas - 72)).toBeLessThanOrEqual(8);
});

test('demo Catetin: cerita es teh terjawab Rp70.000 dengan keyboard saja (LAN-06)', async ({
  page,
}) => {
  const permintaanAi: string[] = [];
  page.on('request', (r) => {
    if (new URL(r.url()).pathname.startsWith('/api/ai')) permintaanAi.push(r.url());
  });
  await page.goto('/');
  const demo = page.locator('#demo');
  const tab = demo.getByRole('tab', { name: 'Catetin' });
  await expect(tab).toBeVisible();
  // Demo tepat setelah tombol hero, jadi satu Tab sudah sampai.
  await page.getByRole('link', { name: 'Lihat cara kerja' }).focus();
  await page.keyboard.press('Tab');
  await expect(tab).toBeFocused();
  await expect(demo).toBeInViewport();

  const cerita = demo.getByRole('button', { name: /tadi jual 20 es teh/ });
  const tabKe = async (sasaran: typeof cerita) => {
    for (let i = 0; i < 3; i += 1) {
      await page.keyboard.press('Tab');
      if (await sasaran.evaluate((e) => e === document.activeElement)) return;
    }
    await expect(sasaran).toBeFocused();
  };
  await tabKe(cerita);
  await page.keyboard.press('Enter');
  await expect(demo.getByRole('region', { name: 'Konfirmasi catatan' })).toBeFocused();
  await tabKe(demo.getByRole('button', { name: 'Simpan 2 transaksi' }));
  await page.keyboard.press('Enter');
  await expect(demo.getByRole('log')).toContainText(/Untung hari ini Rp\s?70\.000, Kak\./);
  expect(permintaanAi).toEqual([]);
});

test('gerobak melaju mengikuti gulir dan kembali saat digulir balik', async ({ page }) => {
  await page.goto('/');
  const jalan = page.locator('.alur-jalan');
  const letak = () =>
    jalan.locator('.lapak-badan').evaluate((e) => new DOMMatrix(getComputedStyle(e).transform).e);
  const gulir = (block: ScrollLogicalPosition) =>
    jalan.evaluate((e, block) => e.scrollIntoView({ block }), block);
  await gulir('end');
  const awal = await letak();
  await gulir('start');
  await expect.poll(letak).toBeGreaterThan(awal + 50);
  await gulir('end');
  await expect.poll(letak).toBeCloseTo(awal, 0);
});

test('demo Catetin: chip → Simpan → Rp100.000/Rp30.000/Rp70.000, tanpa permintaan /api/ai (LAN-06)', async ({
  page,
}) => {
  const permintaanAi: string[] = [];
  page.on('request', (r) => {
    if (new URL(r.url()).pathname.startsWith('/api/ai')) permintaanAi.push(r.url());
  });
  await page.goto('/');
  const demo = page.locator('#demo');
  await demo.scrollIntoViewIfNeeded();
  await expect(demo.getByText('Mode demo · tanpa AI')).toBeVisible();
  await demo
    .getByRole('button', { name: 'tadi jual 20 es teh 5 ribuan, beli gula 30 ribu' })
    .click();
  await demo.getByRole('button', { name: 'Simpan 2 transaksi' }).click();
  await expect(demo.getByTestId('demo-masuk')).toHaveAttribute('data-nilai', '100000');
  await expect(demo.getByTestId('demo-masuk')).toHaveText(/Rp\s?100\.000/);
  expect(teksAngka(await demo.getByTestId('demo-keluar').textContent())).toMatch(/Rp 30\.000/);
  await expect(demo.getByTestId('demo-untung')).toHaveText(/Rp\s?70\.000/);
  expect(permintaanAi).toEqual([]);
});

test('gelembung panorama membuka tab modul di demo', async ({ page }) => {
  await page.goto('/');
  // Panorama dimuat lazy saat mendekati layar.
  await page.locator('footer').scrollIntoViewIfNeeded();
  const gelembung = page.getByRole('button', { name: /Keripik Mbak Ani/ });
  await gelembung.scrollIntoViewIfNeeded();
  await gelembung.click();
  await expect(page.getByRole('tab', { name: /Siapin/ })).toHaveAttribute('aria-selected', 'true');
});

test.describe('gerak dikurangi (LAN-07, ADR-016)', () => {
  test.use({ reducedMotion: 'reduce' });

  test('Lenis tidak aktif dan alur cara kerja tampil penuh', async ({ page }) => {
    await page.goto('/');
    await page.locator('#cara-kerja').scrollIntoViewIfNeeded();
    await expect(page.locator('html')).not.toHaveClass(/lenis/);
    // Tidak ada animasi yang berjalan atau terikat gulir di seluruh halaman.
    expect(await page.evaluate(() => document.getAnimations().length)).toBe(0);
    const buku = page.locator('section.alur-bagian');
    await expect(buku).toHaveAttribute('data-tampil', 'true');
    const baris = buku.getByRole('listitem');
    await expect(baris).toHaveCount(4);
    for (const judul of [
      'Cek kondisi usaha',
      'Catat penjualan lewat chat',
      'Bikin konten promosi',
      'Siapkan berkas',
    ]) {
      await expect(buku.getByText(judul)).toBeVisible();
    }
  });
});

test.describe('desktop', () => {
  test.use({ viewport: { width: 1280, height: 800 }, isMobile: false, hasTouch: false });

  test('Lenis aktif tanpa preferensi gerak dikurangi dan tautan jangkar menggulir', async ({
    page,
  }) => {
    await page.goto('/');
    await expect(page.locator('html')).toHaveClass(/lenis/);
    await page.getByRole('banner').getByRole('link', { name: 'Tanya jawab' }).click();
    await expect(page.getByRole('heading', { name: /Yang sering ditanyakan/ })).toBeFocused();
    // Bagian berhenti tepat di bawah kepala setinggi 72 px.
    const atas = (await page.locator('#tanya-jawab').boundingBox())!.y;
    expect(Math.abs(atas - 72)).toBeLessThanOrEqual(8);

    await page.getByRole('link', { name: 'BANTUIN, ke atas halaman' }).click();
    await expect.poll(() => page.evaluate(() => window.scrollY)).toBeLessThan(5);
  });

  test('tautan jangkar yang ditekan sebelum semua bagian ditata tetap berhenti tepat', async ({
    page,
  }) => {
    // Browser tidak pernah luang, jadi bagian bawah masih setinggi perkiraan saat tautan ditekan.
    await page.addInitScript(() => {
      window.requestIdleCallback = () => 0;
      let terjauh = 0;
      window.addEventListener('scroll', () => {
        terjauh = Math.max(terjauh, window.scrollY);
        document.documentElement.dataset.terjauh = String(terjauh);
      });
    });
    await page.goto('/');
    await expect(page.locator('#tanya-jawab')).not.toHaveAttribute('data-tertata');
    await page.getByRole('banner').getByRole('link', { name: 'Tanya jawab' }).click();
    await expect(page.getByRole('heading', { name: 'Yang sering ditanyakan.' })).toBeFocused();
    const { atas, kebablasan } = await page.locator('#tanya-jawab').evaluate((e) => ({
      atas: e.getBoundingClientRect().top,
      kebablasan: Number(document.documentElement.dataset.terjauh) - window.scrollY,
    }));
    expect(Math.abs(atas - 72)).toBeLessThanOrEqual(8);
    expect(kebablasan).toBeLessThanOrEqual(8);
  });

  test('draf dan tombol Simpan langsung terlihat di panel chat', async ({ page }) => {
    await page.goto('/');
    const demo = page.locator('#demo');
    await expect(demo.getByRole('tab', { name: 'Catetin' })).toBeVisible();
    await demo.evaluate((e) => e.scrollIntoView());
    await demo.getByRole('button', { name: /tadi jual 20 es teh/ }).click();
    const simpan = demo.getByRole('button', { name: 'Simpan 2 transaksi' });
    await expect(simpan).toBeInViewport({ ratio: 1 });
  });

  // Roda mouse sungguhan (page.mouse.wheel), bukan scrollTo: memeriksa jalur Lenis yang dipakai orang.
  const gulirDiAtas = async (page: Page, pemilih: string, dy: number) => {
    const kotak = (await page.locator(pemilih).first().boundingBox())!;
    await page.mouse.move(kotak.x + kotak.width / 2, kotak.y + kotak.height / 2);
    const awal = await page.evaluate(() => window.scrollY);
    await page.mouse.wheel(0, dy);
    await page.waitForTimeout(1200);
    return { awal, akhir: await page.evaluate(() => window.scrollY) };
  };

  test('roda mouse di atas ilustrasi Jalan Cilin tetap menggulir halaman', async ({ page }) => {
    await page.goto('/');
    // Panorama dimuat malas: gulir dengan roda sampai ia terpasang.
    const panorama = page.locator('.panorama-gulir');
    await page.mouse.move(640, 400);
    await expect
      .poll(
        async () => {
          await page.mouse.wheel(0, 1500);
          await page.waitForTimeout(200);
          return panorama.count();
        },
        { timeout: 30_000 },
      )
      .toBeGreaterThan(0);
    await panorama.evaluate((el) => el.scrollIntoView({ block: 'center' }));
    await page.waitForTimeout(800);
    const { awal, akhir } = await gulirDiAtas(page, '.panorama-gulir', -400);
    expect(akhir).toBeLessThan(awal);
  });

  test('roda mouse di atas panel demo menggulir halaman bila panel tidak bisa/sudah mentok', async ({
    page,
  }) => {
    await page.goto('/');
    await page.locator('.demo-hasil').first().scrollIntoViewIfNeeded();
    await page.waitForTimeout(800);
    const hasil = await gulirDiAtas(page, '.demo-hasil', 300);
    expect(hasil.akhir).toBeGreaterThan(hasil.awal);

    // Isi chat demo sampai panel meluap, lalu taruh di ujung bawah.
    await page.locator('.demo-chip button').first().click();
    const pesan = page.locator('.demo-pesan').first();
    await expect.poll(() => pesan.evaluate((e) => e.scrollHeight > e.clientHeight)).toBe(true);
    await pesan.evaluate((e) => (e.scrollTop = e.scrollHeight));
    await page.waitForTimeout(300);
    const chat = await gulirDiAtas(page, '.demo-pesan', 300);
    expect(chat.akhir).toBeGreaterThan(chat.awal);
  });
});

for (const lebar of [360, 768, 1280]) {
  test(`tanpa gulir horizontal halaman di ${lebar} px`, async ({ page }) => {
    await page.setViewportSize({ width: lebar, height: 800 });
    await page.goto('/');
    await page.locator('footer').scrollIntoViewIfNeeded();
    const lebih = await page.evaluate(
      () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
    );
    expect(lebih).toBeLessThanOrEqual(0);
  });
}

test('axe: tanpa pelanggaran serius atau kritis', async ({ page }) => {
  // Keadaan stabil tanpa animasi masuk yang sedang berjalan (kontras dihitung pada opasitas penuh).
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/');
  // Muat semua bagian lazy sebelum diperiksa.
  await page.evaluate(async () => {
    for (let y = 0; y < document.body.scrollHeight; y += 600) {
      window.scrollTo(0, y);
      await new Promise((r) => setTimeout(r, 40));
    }
    window.scrollTo(0, 0);
  });
  const hasil = await new AxeBuilder({ page })
    .withTags(['wcag2a', 'wcag2aa', 'wcag22aa'])
    .analyze();
  const berat = hasil.violations.filter((v) => v.impact === 'serious' || v.impact === 'critical');
  expect(berat.map((v) => `${v.id}: ${v.nodes.map((n) => n.target).join(' | ')}`)).toEqual([]);
});

test('gerak masuk: semua bagian muncul setelah digulir dan tidak ada yang tersembunyi', async ({
  page,
}) => {
  await page.goto('/');
  await expect(page.locator('.landing')).toHaveAttribute('data-gerak', 'aktif');
  await page.evaluate(async () => {
    for (let y = 0; y < document.body.scrollHeight; y += 400) {
      window.scrollTo(0, y);
      await new Promise((r) => setTimeout(r, 60));
    }
  });
  await expect(page.locator('[data-muncul]:not(.tampil)')).toHaveCount(0);
  await page.waitForTimeout(1500); // transisi terakhir selesai
  const tersembunyi = await page.evaluate(
    () =>
      [...document.querySelectorAll('[data-muncul]')].filter(
        (e) => getComputedStyle(e).opacity === '0',
      ).length,
  );
  expect(tersembunyi).toBe(0);
});
