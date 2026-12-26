/** Salin teks ke papan klip dan unduh teks sebagai berkas (lintas modul). */
export async function salinTeks(teks: string): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(teks);
    return true;
  } catch {
    return salinCaraLama(teks);
  }
}

/** Untuk http://alamat-wifi, yang tidak punya `navigator.clipboard`, dan browser yang menolak izinnya. */
function salinCaraLama(teks: string): boolean {
  const fokus = document.activeElement;
  const kotak = document.createElement('textarea');
  kotak.value = teks;
  kotak.readOnly = true; // papan ketik HP tidak ikut terbuka
  kotak.style.cssText = 'position:fixed;top:0;opacity:0;font-size:16px'; // < 16px membuat iOS memperbesar layar
  document.body.append(kotak);
  kotak.focus({ preventScroll: true });
  kotak.select();
  try {
    return document.execCommand('copy');
  } catch {
    return false;
  } finally {
    kotak.remove();
    if (fokus instanceof HTMLElement) fokus.focus({ preventScroll: true });
  }
}

export function unduhTeks(namaBerkas: string, teks: string) {
  const url = URL.createObjectURL(new Blob([teks], { type: 'text/plain;charset=utf-8' }));
  const a = document.createElement('a');
  a.href = url;
  a.download = namaBerkas;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 0);
}
