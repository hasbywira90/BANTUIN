/**
 * Gerobak "Es Teh Bu Rina" tampak depan, digambar sendiri (design-brief 4.6). Benang cerita landing:
 * berdiri di hero, lalu melewati empat langkah di Cara kerja. Badan dan roda punya kelas sendiri
 * supaya bisa melaju; pot tanaman tetap di tempatnya.
 */
const PETAK_KANOPI = Array.from({ length: 9 }, (_, i) => ({
  kiri: 26 + (i * 186) / 9,
  atas: 49 + (i * 140) / 9,
  warna: i % 2 ? 'var(--surface)' : 'var(--orange-500)',
}));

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
    <g transform={`translate(${x} 183)`}>
      <g className="lapak-roda">
        <circle r="21" strokeWidth="4" />
        <circle r="16" />
        <path d="M0-16v32M-16 0h32M-11-11l22 22M-11 11l22-22" strokeWidth="1.1" />
        <circle r="4" fill="var(--orange-500)" />
      </g>
    </g>
  );
}

export function Lapak() {
  return (
    <svg
      className="lapak"
      viewBox="0 0 240 216"
      fill="var(--cream)"
      stroke="var(--art-line)"
      strokeWidth="2"
      strokeLinejoin="round"
      strokeLinecap="round"
      aria-hidden="true"
      focusable="false"
    >
      <g className="lapak-badan">
        <ellipse cx="120" cy="204" rx="110" ry="7" fill="var(--line)" stroke="none" opacity=".55" />
        {/* Bidang krem menutup jalan di belakang, lalu tiang, gagang dorong, dan papan nama */}
        <path d="M45 30h148v110H45z" stroke="none" />
        <path d="M42 45h6v119h-6zM190 45h6v119h-6z" fill="var(--sand)" />
        <path d="M41 56h156" strokeWidth="4" />
        <path d="M12 157h34v7H12a3.5 3.5 0 010-7Z" />
        <path d="M62 34v28M175 34v28" fill="none" />
        <rect x="54" y="60" width="130" height="27" rx="4" fill="var(--surface)" />
        <text x="119" y="79" className="lapak-papan" fontSize="15">
          Es Teh Bu Rina
        </text>
        {/* Toples gula dan tiga gelas es teh */}
        <path d="M56 97h36v35H56Z" fill="var(--surface)" />
        <path d="M57 108h34v19H57zM55 96h38v4H55Z" fill="var(--orange-500)" />
        <path d="M62 113h6m9 8h6m-4-7h4" stroke="var(--cream)" />
        <Gelas x={104} />
        <Gelas x={127} />
        <Gelas x={150} />
        {/* Badan gerobak dan papan harga */}
        <path d="M35 142h166v46H35z" fill="var(--warn-bg)" />
        <path d="M44 146v31m14-31v28m15-28v31m95-31v31m14-31v31m11-31v31" opacity=".55" />
        <rect x="29" y="133" width="177" height="10" rx="3" fill="var(--surface)" />
        <rect x="80" y="150" width="76" height="31" rx="4" />
        <text x="118" y="171" className="lapak-papan" fontSize="16">
          5 RIBU
        </text>
        <Roda x={53} />
        <Roda x={183} />
        {/* Kanopi bergaris */}
        <path d="M49 6h140l23 27H26Z" fill="var(--surface)" />
        {PETAK_KANOPI.map((p) => (
          <path
            key={p.kiri}
            fill={p.warna}
            d={`M${p.atas} 6h15.56L${p.kiri + 20.67} 33v8c0 14-20.67 14-20.67 0v-8Z`}
          />
        ))}
        <path d="M26 33h186M48 6h142" fill="none" />
        <path
          d="M16 72l9 6M30 60l4 10M11 88h12"
          stroke="var(--orange-500)"
          strokeWidth="4"
          fill="none"
        />
      </g>
      <path
        d="M216 184q-22-18-19-30 16 4 19 30m-1 1q-8-25 6-45 12 12-6 45m2 0q4-18 19-24-1 15-19 24"
        fill="var(--green-50)"
      />
      <path d="M204 182h25l-4 21h-17Z" fill="var(--warn-bg)" />
      <rect x="202" y="180" width="29" height="6" rx="2" />
    </svg>
  );
}
