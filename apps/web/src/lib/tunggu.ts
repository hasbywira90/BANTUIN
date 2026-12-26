const BATAS_TUNGGU_MS = 200;

/** Hasil baca data lokal untuk tampilan pertama. Bila lebih lambat dari batas, `undefined` dan layar menampilkan status memuat. */
export async function tungguSebentar<T>(janji: Promise<T>): Promise<T | undefined> {
  let waktu: ReturnType<typeof setTimeout> | undefined;
  const batas = new Promise<undefined>((resolve) => {
    waktu = setTimeout(() => resolve(undefined), BATAS_TUNGGU_MS);
  });
  try {
    return await Promise.race([janji, batas]);
  } finally {
    clearTimeout(waktu);
  }
}
