import { expect, test } from '@playwright/test';

test('pil mengikuti rute tanpa mengganti atau menggeser baris navigasi', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 568 });
  await page.goto('/app');
  const nav = page.getByRole('navigation', { name: 'Navigasi utama' });
  const baris = nav.getByRole('list');
  const tab = nav.getByRole('link');
  await expect(tab).toHaveCount(5);
  const awal = await baris.elementHandle();
  const kotak = await baris.boundingBox();
  const periksa = async (nama: string, durasi = '0.25s') => {
    await expect(nav.locator('[aria-current="page"]')).toHaveText(nama);
    await expect
      .poll(() =>
        baris.evaluate((ul) => {
          const gaya = getComputedStyle(ul, '::before');
          const aktif = ul.querySelector('[aria-current="page"]')!.getBoundingClientRect();
          const x =
            ul.getBoundingClientRect().left +
            parseFloat(gaya.left) +
            new DOMMatrixReadOnly(gaya.transform).m41 +
            parseFloat(gaya.width) / 2;
          return {
            durasi: gaya.transitionDuration,
            tepat: Math.abs(x - aktif.left - aktif.width / 2) < 1,
          };
        }),
      )
      .toEqual({ durasi, tepat: true });
    expect(await baris.boundingBox()).toEqual(kotak);
    expect(await baris.evaluate((ul, lama) => ul === lama, awal)).toBe(true);
  };

  await periksa('Beranda');
  await nav.getByRole('link', { name: 'Siapin' }).tap();
  await periksa('Siapin');
  await page.goBack();
  await periksa('Beranda');
  await page.goForward();
  await periksa('Siapin');

  await page.emulateMedia({ reducedMotion: 'reduce' });
  await nav.getByRole('link', { name: 'Catetin' }).press('Enter');
  await periksa('Catetin', '0s');
  await page.reload();
  await expect(nav.locator('[aria-current="page"]')).toHaveText('Catetin');
});

test('halaman baru mulai dari atas, fokus di judulnya, dan judul tab ikut berganti', async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 640 });
  await page.goto('/app/ramein');
  const nav = page.getByRole('navigation', { name: 'Navigasi utama' });
  const judul = page.getByRole('heading', { level: 1 });
  const gulir = () => page.evaluate(() => Math.round(window.scrollY));
  await expect(page).toHaveTitle('Ramein: bikin konten promosi | BANTUIN');
  await expect(judul).not.toBeFocused();

  await page.getByRole('button', { name: 'Bikin konten' }).waitFor();
  await page.evaluate(() => window.scrollTo(0, 300));
  await nav.getByRole('link', { name: 'Beranda' }).tap();
  await expect(page).toHaveTitle('Beranda | BANTUIN');
  await expect(judul).toBeFocused();
  // Fokus ini untuk pembaca layar: sentuhan tidak boleh memunculkan garis fokus di judul.
  expect(await judul.evaluate((el) => getComputedStyle(el).outlineStyle)).toBe('none');
  expect(await gulir()).toBe(0);

  await page.goBack();
  await expect(judul).toHaveText('Bikin draf promosi');
  await expect(judul).toBeFocused();
  await expect.poll(gulir).toBe(300);

  await nav.getByRole('link', { name: 'Catetin' }).press('Enter');
  await expect(judul).toHaveText('Catetin');
  await expect(judul).toBeFocused();
  // Tab Catetin memakai kepala yang sama: fokus tetap di tab, isinya diumumkan.
  const tab = page.getByRole('navigation', { name: 'Menu Catetin' });
  await tab.getByRole('link', { name: 'Riwayat' }).press('Enter');
  await expect(page).toHaveTitle('Riwayat transaksi | BANTUIN');
  await expect(tab.getByRole('link', { name: 'Riwayat' })).toBeFocused();
  await expect(page.getByRole('status').filter({ hasText: 'Riwayat transaksi' })).toBeAttached();
});

test('kolom transaksi tetap di atas navigasi saat ruang ketik menyusut', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 568 });
  await page.goto('/app/catetin');
  const input = page.getByLabel('Ketik transaksi');
  await input.tap();
  await input.fill('Catatan');
  for (const height of [275, 568]) {
    await page.setViewportSize({ width: 320, height });
    await expect
      .poll(() =>
        input.evaluate((el) => {
          const kolom = el.getBoundingClientRect();
          const nav = document.querySelector('.nav-utama')!.getBoundingClientRect();
          return kolom.top >= 0 && kolom.bottom <= nav.top && nav.bottom <= window.innerHeight;
        }),
      )
      .toBe(true);
    await expect(input).toBeFocused();
    await expect(input).toHaveValue('Catatan');
  }
});

test('lima target tetap terjangkau dengan teks 200% dan inset bawah', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 568 });
  await page.goto('/app/catetin/laporan');
  const nav = page.getByRole('navigation', { name: 'Navigasi utama' });
  const tab = nav.getByRole('link');
  await expect(tab).toHaveCount(5);
  await page.evaluate(async () => {
    document.documentElement.style.fontSize = '200%';
    document.documentElement.style.setProperty('--safe-bottom', '34px');
    await document.fonts.ready;
  });
  for (const tautan of await tab.all()) {
    await expect(tautan).toBeInViewport({ ratio: 1 });
    const kotak = (await tautan.boundingBox())!;
    expect(kotak.width).toBeGreaterThanOrEqual(44);
    expect(kotak.height).toBeGreaterThanOrEqual(44);
    expect(kotak.y + kotak.height).toBeLessThanOrEqual(568 - 34);
  }
  await page.goto('/app/cekin');
  await expect(nav).toBeVisible();
  expect(
    await nav.getByRole('list').evaluate((el) => getComputedStyle(el, '::before').content),
  ).toBe('none');
});

for (const rute of ['/', '/app']) {
  test(`Lewati ke konten di ${rute} tersembunyi sampai difokuskan, juga saat teks 200%`, async ({
    page,
  }) => {
    await page.setViewportSize({ width: 320, height: 568 });
    await page.goto(rute);
    const lewati = page.getByRole('link', { name: 'Lewati ke konten' });
    await expect(lewati).toBeAttached();
    await page.evaluate(() => {
      document.documentElement.style.fontSize = '200%';
    });
    await expect(lewati).not.toBeInViewport();
    await lewati.focus();
    await expect(lewati).toBeInViewport({ ratio: 1 });
  });
}

test('fokus Tab selalu tampil di atas navigasi bawah', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/app/ramein');
  const terakhir = page.getByRole('button', { name: 'Bikin konten' });
  await terakhir.waitFor();
  for (let i = 0; i < 40; i++) {
    await page.keyboard.press('Tab');
    const fokus = await page.evaluate(() => {
      const nav = document.querySelector('.nav-utama')!;
      const el = document.activeElement as HTMLElement;
      return {
        nama: el.innerText || el.getAttribute('placeholder') || el.tagName,
        // Positif berarti bagian bawah elemen berada di balik navigasi.
        tertutup: nav.contains(el)
          ? 0
          : Math.round(el.getBoundingClientRect().bottom - nav.getBoundingClientRect().top),
      };
    });
    expect(fokus.tertutup, `fokus di "${fokus.nama}"`).toBeLessThanOrEqual(0);
    if (await terakhir.evaluate((el) => el === document.activeElement)) return;
  }
  throw new Error('Tombol Bikin konten tidak tercapai dengan Tab');
});
