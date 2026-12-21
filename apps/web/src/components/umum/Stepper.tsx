/** "Langkah 2 dari 4" + batang kemajuan (DESIGN 5). */
export function Stepper({
  langkah,
  total,
  judul,
  satuan = 'Langkah',
}: {
  langkah: number;
  total: number;
  judul?: string;
  satuan?: string;
}) {
  return (
    <div className="stepper">
      <p className="label">
        {satuan} {langkah} dari {total}
        {judul ? `: ${judul}` : ''}
      </p>
      <progress
        className="stepper-batang"
        max={total}
        value={langkah}
        aria-label={`${satuan} ${langkah} dari ${total}`}
      />
    </div>
  );
}
