/** Salin teks ke papan klip dan unduh teks sebagai berkas (lintas modul). */
export async function salinTeks(teks: string): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(teks);
    return true;
  } catch {
    return false;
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
