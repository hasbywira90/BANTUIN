/** Kertas catatan kecil miring yang melayang pelan. Dekoratif (design-brief 7.1). */
export function KertasMelayang({ teks, indeks }: { teks: string; indeks: number }) {
  return (
    <span
      className="kertas-melayang"
      aria-hidden="true"
      style={{ '--i': indeks } as React.CSSProperties}
    >
      {teks}
    </span>
  );
}
