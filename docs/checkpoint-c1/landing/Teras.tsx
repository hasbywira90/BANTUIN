// Detail lapak mengikuti koordinat JalanCilin, disisipkan setelah latar tersedia.
export function Teras() {
  return (
    <svg
      className="c1-teras"
      viewBox="0 0 1600 420"
      preserveAspectRatio="xMidYMax slice"
      aria-hidden="true"
      focusable="false"
    >
      <defs>
        <g id="daun-kios" stroke="var(--art-line)" strokeWidth="1.6" strokeLinejoin="round">
          <path
            d="M15 34Q-1 25 0 10Q15 16 15 34M15 34Q5 5 19 0Q26 13 15 34M15 34Q19 15 31 14Q30 28 15 34Z"
            fill="var(--green-50)"
          />
          <path d="M4 34H26L22 52H8Z" fill="var(--warn-bg)" />
          <rect x="3" y="31" width="24" height="5" rx="1" fill="var(--cream)" />
        </g>
        <g
          id="etalase"
          stroke="var(--art-line)"
          strokeWidth="1.4"
          fill="var(--cream)"
          strokeLinejoin="round"
        >
          <rect width="96" height="58" rx="2" />
          <path d="M0 36H96V58H0Z" fill="var(--sand)" />
          <path
            d="M6 33V13H21V33M26 33V18H38V33M80 33V17H89V33M6 20H21M80 23H89M57 3V19"
            fill="none"
          />
          <path
            d="M48 21q10-16 19 0zm-42-9h15v3H6Zm19 5h14v3H25Zm54-1h11v3H79Z"
            fill="var(--orange-500)"
          />
          <rect x="-3" y="32" width="102" height="5" />
          <path d="M18 40v18m17-18v18m17-18v18m17-18v18m17-18v18" />
        </g>
      </defs>
      <use href="#etalase" x="148" y="272" />
      <use href="#etalase" x="764" y="272" />
      <use href="#etalase" x="1207" y="272" />
      <path d="M912 258h130v72H912Z" className="il-g il-p" />
      <path d="M917 268h120m-71-9v71m43-71v71" className="il-g" />
      {[920, 970, 1011].map((x) => (
        <g key={x} transform={`translate(${x} 0)`}>
          <path
            d="M13 272l-12 7 5 10 6-3v20h20v-20l6 3 5-10-12-7q-8 8-18 0Z"
            className="il-g il-b"
          />
          <path d="M22 268v6M14 273l8-3 8 3" className="il-g" />
        </g>
      ))}
      {[98, 274, 410, 530, 722, 858, 1040, 1150, 1309, 1510].map((x) => (
        <use key={x} href="#daun-kios" x={x} y="279" />
      ))}
    </svg>
  );
}
