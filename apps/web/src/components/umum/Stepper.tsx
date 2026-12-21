/** "Langkah 2 dari 4" + batang kemajuan (DESIGN 5). */
export function Stepper({
  langkah,
  total,
  judul,
}: {
  langkah: number;
  total: number;
  judul: string;
}) {
  return (
    <div className="stepper">
      <p className="label">
        Langkah {langkah} dari {total}: {judul}
      </p>
      <progress
        className="stepper-batang"
        max={total}
        value={langkah}
        aria-label={`Langkah ${langkah} dari ${total}`}
      />
    </div>
  );
}
