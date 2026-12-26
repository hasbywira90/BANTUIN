import senang from '../../../apps/web/src/aset/cilin/cilin-senang.svg';

// Gerobak tampak depan. Cilin baru muncul di demo dan Beranda.
function Gelas({ x }: { x: number }) {
  return (
    <g transform={`translate(${x} 110)`}>
      <path d="M9 3l4-12h4" fill="none" />
      <path d="M0 0h16l-2 23H2Z" fill="var(--surface)" />
      <path d="M2 6h12l-1.6 15H3.5Z" fill="var(--orange-500)" stroke="none" />
      <path d="M-1 0h18M5 10l3 1m3-3v2" fill="none" />
      <circle cx="12" cy="14" r="3.6" />
    </g>
  );
}
function Roda({ x }: { x: number }) {
  return (
    <g transform={`translate(${x} 183)`} fill="var(--cream)">
      <circle r="21" strokeWidth="4" />
      <circle r="16" />
      <path d="M0-16v32M-16 0h32M-11-11l22 22M-11 11l22-22" strokeWidth="1.1" />
      <circle r="4" fill="var(--orange-500)" />
    </g>
  );
}
export function Lapak({ cilin = false }: { cilin?: boolean }) {
  return (
    <svg
      viewBox="0 0 240 216"
      className="c1-gerobak"
      fill="var(--cream)"
      aria-hidden="true"
      focusable="false"
      stroke="var(--art-line)"
      strokeWidth="2"
      strokeLinejoin="round"
      strokeLinecap="round"
    >
      <ellipse cx="120" cy="204" rx="110" ry="7" fill="var(--line)" stroke="none" opacity=".55" />
      <path d="M42 45h6v119h-6zM190 45h6v119h-6z" fill="var(--sand)" />
      <path d="M41 56h156" strokeWidth="4" />
      <path d="M12 157h34v7H12a3.5 3.5 0 010-7Z" />
      {cilin ? (
        <>
          <image href={senang} x="48" y="42" width="114" height="114" />
          <Gelas x={145} />
          <Gelas x={166} />
        </>
      ) : (
        <>
          <path d="M62 34v28M175 34v28" fill="none" />
          <rect x="54" y="60" width="130" height="27" rx="4" fill="var(--surface)" />
          <text
            fontFamily="var(--font)"
            fontSize="15"
            fontWeight="800"
            fill="var(--ink-muted)"
            stroke="none"
            x="119"
            y="79"
            textAnchor="middle"
          >
            Es Teh Bu Rina
          </text>
          <path d="M56 97h36v35H56Z" fill="var(--surface)" />
          <path d="M57 108h34v19H57zM55 96h38v4H55Z" fill="var(--orange-500)" />
          <path d="M62 113h6m9 8h6m-4-7h4" stroke="var(--cream)" />
          <Gelas x={104} />
          <Gelas x={127} />
          <Gelas x={150} />
        </>
      )}
      <path d="M35 142h166v46H35z" fill="var(--warn-bg)" />
      <path d="M44 146v31m14-31v28m15-28v31m95-31v31m14-31v31m11-31v31" opacity=".55" />
      <rect x="29" y="133" width="177" height="10" rx="3" fill="var(--surface)" />
      <rect x="80" y="150" width="76" height="31" rx="4" fill="var(--cream)" />
      <text
        x="118"
        y="171"
        textAnchor="middle"
        fontFamily="var(--font)"
        fontSize="16"
        fontWeight="800"
        stroke="none"
        fill="var(--ink-muted)"
      >
        {cilin ? 'ES TEH' : '5 RIBU'}
      </text>
      <Roda x={53} />
      <Roda x={183} />
      <path d="M49 6h140l23 27H26Z" fill="var(--surface)" />
      {Array.from({ length: 9 }, (_, i) => {
        const x = 26 + (i * 186) / 9,
          atas = 49 + (i * 140) / 9;
        return (
          <path
            key={i}
            fill={i % 2 ? 'var(--surface)' : 'var(--orange-500)'}
            d={`M${atas} 6h15.56L${x + 20.67} 33v8c0 14-20.67 14-20.67 0v-8Z`}
          />
        );
      })}
      <path d="M26 33h186M48 6h142" fill="none" />
      <path
        d="M216 184q-22-18-19-30 16 4 19 30m-1 1q-8-25 6-45 12 12-6 45m2 0q4-18 19-24-1 15-19 24"
        fill="var(--green-50)"
      />
      <path d="M204 182h25l-4 21h-17Z" fill="var(--warn-bg)" />
      <rect x="202" y="180" width="29" height="6" rx="2" />
      <path
        d="M16 72l9 6M30 60l4 10M11 88h12"
        stroke="var(--orange-500)"
        strokeWidth="4"
        fill="none"
      />
    </svg>
  );
}
