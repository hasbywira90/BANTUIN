import { SparkleIcon as Sparkle } from '@phosphor-icons/react/dist/csr/Sparkle';
import { TEKS } from '../../lib/teks.js';

/** Penanda hasil AI (UMU-08) + label "Mode demo" bila respons berasal dari mode demo. */
export function PenandaAI({ demo = false }: { demo?: boolean }) {
  return (
    <p className="penanda-ai">
      <Sparkle size={16} weight="fill" aria-hidden="true" />
      <span>{TEKS.penandaAI}</span>
      {demo && <span className="lencana-demo">Mode demo</span>}
    </p>
  );
}
